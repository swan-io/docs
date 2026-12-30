/**
 * Swizzle (eject) of @theme/Mermaid.
 *
 * Adds a zoom affordance to every Mermaid diagram: a hover-revealed "full screen"
 * button (top right) that opens the diagram in a full-viewport overlay so large
 * sequence/flow diagrams stay readable. Close with the button, Escape, or a
 * backdrop click. All styling lives in src/css/ia-shell.css (per the styles.css
 * guardrail); the render path mirrors the upstream component.
 *
 * Doc pages feel, round 2 (src/css/ia-feel.css, parts 19 and 24):
 * - The full-screen view grows from the diagram in the page, and goes back
 *   into it when it closes.
 * - A diagram is drawn in the browser, a moment after its page. The box is
 *   there from the start and holds the diagram's room; when the drawing
 *   arrives the box glides to its size and the drawing fades in, so the text
 *   under it is not pushed down in one frame.
 * Both are off with prefers-reduced-motion: reduce.
 */
import React, {useEffect, useMemo, useRef, useState} from 'react';
import ErrorBoundary from '@docusaurus/ErrorBoundary';
import useIsomorphicLayoutEffect from '@docusaurus/useIsomorphicLayoutEffect';
import {
  ErrorBoundaryErrorMessageFallback,
  useColorMode,
} from '@docusaurus/theme-common';
import {
  MermaidContainerClassName,
  useMermaidConfig,
  useMermaidRenderResult,
} from '@docusaurus/theme-mermaid/client';
import DOMPurify from 'dompurify';

const EASE = 'cubic-bezier(0.3, 0.7, 0.2, 1)'; // --ia-feel-ease (ia-feel.css)
const OPEN_MS = 240;
const CLOSE_MS = 200;
const AT_REST = {transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 6px)'};
const still = () =>
  typeof window === 'undefined' ||
  !window.matchMedia ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The height each diagram took the last time it was drawn, by its source: on
// a return visit the room held is the right one, and nothing moves.
const heights = new Map();

// The transform and the clip that put the drawing of the full-screen stage
// exactly on the diagram in the page: the view starts (or ends) there. Read
// with no animation running on the stage.
function flight(stage, from) {
  const inner = stage && stage.querySelector('svg');
  if (!inner || !from || !stage.animate) {
    return null;
  }
  const S = stage.getBoundingClientRect();
  const I = inner.getBoundingClientRect();
  const R = from.getBoundingClientRect();
  if (!I.width || !R.width) {
    return null;
  }
  const s = R.width / I.width;
  const x = R.left - S.left - s * (I.left - S.left);
  const y = R.top - S.top - s * (I.top - S.top);
  const top = I.top - S.top;
  const left = I.left - S.left;
  const right = S.right - I.right;
  const bottom = Math.max(0, S.height - top - R.height / s);
  return {
    transform: `translate(${x}px, ${y}px) scale(${s})`,
    clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 6px)`,
  };
}

// Dark mode (30 December 2026). Mermaid takes plain hex values, so the palette
// of src/css/ia-dark.css is repeated here: keep the two in step.
const DARK = {
  card: '#111113', // the page card
  raise: '#1a1a1d',
  line: '#39393d',
  accent: '#7857ee',
  text: '#b9b9c0',
  muted: '#85858c',
};
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function rgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
// `share` of colour a over colour b.
function mix(a, b, share) {
  const x = rgb(a);
  const y = rgb(b);
  return (
    '#' +
    x
      .map((v, i) => Math.round(v * share + y[i] * (1 - share)).toString(16).padStart(2, '0'))
      .join('')
  );
}
const NODE = mix(DARK.accent, DARK.card, 0.15);
const EDGE = mix(DARK.accent, DARK.card, 0.72);
const NOTE = '#ffd32a'; // Sunglow
const DARK_VARIABLES = {
  darkMode: true,
  background: DARK.card,
  primaryColor: NODE,
  primaryBorderColor: EDGE,
  primaryTextColor: DARK.text,
  secondaryColor: DARK.raise,
  secondaryBorderColor: DARK.line,
  secondaryTextColor: DARK.text,
  tertiaryColor: DARK.raise,
  tertiaryBorderColor: DARK.line,
  tertiaryTextColor: DARK.text,
  mainBkg: NODE,
  nodeBorder: EDGE,
  textColor: DARK.text,
  titleColor: DARK.text,
  lineColor: DARK.muted,
  clusterBkg: DARK.raise,
  clusterBorder: DARK.line,
  edgeLabelBackground: DARK.card,
  actorBkg: NODE,
  actorBorder: EDGE,
  actorTextColor: DARK.text,
  actorLineColor: DARK.muted,
  signalColor: DARK.muted,
  signalTextColor: DARK.text,
  labelBoxBkgColor: NODE,
  labelBoxBorderColor: EDGE,
  labelTextColor: DARK.text,
  loopTextColor: DARK.text,
  activationBkgColor: DARK.raise,
  activationBorderColor: EDGE,
  sequenceNumberColor: '#ffffff', // on a violet disc (ia-dark.css, part 7)
  noteBkgColor: mix(NOTE, DARK.card, 0.18),
  noteBorderColor: mix(NOTE, DARK.card, 0.6),
  noteTextColor: DARK.text,
  labelColor: DARK.text,
  altBackground: DARK.raise,
};

// A box coloured by hand (`style X fill:#fffdf4,stroke:#cca922` or a `classDef`)
// has a light fill made for the light page. In dark mode the box becomes an
// outline: the fill gives way to the card colour, the line keeps the box's own
// colour (a little lighter, 1.5px unless a width is set), and a hand-set text
// colour gives way to the page's. A box whose fill and line are the same colour
// is a solid chip and stays as written, unless it is too dark to see on the
// card (a black chip): then its line takes the palette's line colour.
const STYLE_LINE = /^(\s*(?:style|classDef)\s+\S+\s+)(.*)$/gm;
// A band behind the steps of a sequence diagram (`rect rgb(253, 235, 219)`) is a
// pale tint: in dark mode its hue is brought out, then laid thinly on the card.
const BAND_LINE = /^(\s*rect\s+)rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)/gm;
function darkBand(whole, head, ...parts) {
  const tint = parts.slice(0, 3).map(Number);
  const low = Math.min(...tint);
  const span = Math.max(...tint) - low || 1;
  const card = rgb(DARK.card);
  const band = tint.map((v, i) => Math.round((55 + (200 * (v - low)) / span) * 0.16 + card[i] * 0.84));
  return `${head}rgb(${band.join(', ')})`;
}
function recolour(text) {
  return text.replace(BAND_LINE, darkBand).replace(STYLE_LINE, (whole, head, props) => {
    const fill = /fill:\s*(#[0-9a-f]{3,6})\b/i.exec(props);
    const stroke = /stroke:\s*(#[0-9a-f]{3,6})\b/i.exec(props);
    if (!fill || !HEX.test(fill[1]) || (stroke && !HEX.test(stroke[1]))) return whole;
    if (stroke && rgb(fill[1]).join() === rgb(stroke[1]).join()) {
      const dim = Math.max(...rgb(fill[1])) < 56;
      return dim ? head + props.replace(stroke[0], `stroke:${DARK.line}`) : whole;
    }
    const ink = stroke ? stroke[1] : fill[1];
    const line = `stroke:${mix(ink, '#ffffff', 0.72)}`;
    let out = props.replace(fill[0], `fill:${DARK.card}`);
    out = stroke ? out.replace(stroke[0], line) : `${out},${line}`;
    if (!/stroke-width:/i.test(out)) out += ',stroke-width:1.5px';
    out = out.replace(/(^|,)(\s*)color:\s*#[0-9a-f]{3,6}\b/i, `$1$2color:${DARK.text}`);
    return head + out;
  });
}

// Does the diagram keep a solid chip (a colour sample)? On paper its colours
// must stay as they are (ia-dark.css, part 9).
function hasChip(text) {
  return [...text.matchAll(STYLE_LINE)].some(([, , props]) => {
    const fill = /fill:\s*(#[0-9a-f]{3,6})\b/i.exec(props);
    const stroke = /stroke:\s*(#[0-9a-f]{3,6})\b/i.exec(props);
    return Boolean(fill && stroke) && fill[1].toLowerCase() === stroke[1].toLowerCase();
  });
}

// Mermaid measures each label once, when it draws. Drawn before the site's font
// is there, a box would keep the width of the fallback font: so wait for the
// font, for a second and a half at most.
let fontReady = false;
let fontWait = null;
function waitForFont() {
  if (!fontWait) {
    const load = document.fonts?.load
      ? Promise.all([
          document.fonts.load('400 16px Inter'),
          document.fonts.load('600 16px Inter'),
        ]).catch(() => {})
      : Promise.resolve();
    fontWait = Promise.race([load, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      fontReady = true;
    });
  }
  return fontWait;
}
function useFontReady() {
  const [ready, setReady] = useState(fontReady);
  useEffect(() => {
    if (ready) return undefined;
    let on = true;
    waitForFont().then(() => on && setReady(true));
    return () => {
      on = false;
    };
  }, [ready]);
  return ready;
}

const SANITIZE = {
  USE_PROFILES: {svg: true, svgFilters: true},
  ADD_TAGS: ['foreignObject', 'div', 'span', 'p', 'br', 'b', 'strong', 'i', 'em', 'code'],
  HTML_INTEGRATION_POINTS: {foreignobject: true},
};

function ExpandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M16 3h3a2 2 0 0 1 2 2v3" />
      <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

// `renderResult` is null until Mermaid has drawn the diagram: the box then
// holds its room (`data-hold`, ia-feel.css).
function MermaidBox({renderResult, text}) {
  const box = useRef(null);
  const ref = useRef(null);
  const overlay = useRef(null);
  const overlayRef = useRef(null);
  const held = useRef(0); // the height of the room, while the drawing is awaited
  const closing = useRef(false);
  const [expanded, setExpanded] = useState(false);

  // Mermaid writes a node's label as HTML inside a foreignObject. DOMPurify's
  // SVG profile knows neither: without these settings it keeps the words but
  // drops the tags, and a <br/> glues two words. Text tags only: no links,
  // images, or form fields. Scripts and handlers are always removed.
  const safeSvg = renderResult
    ? DOMPurify.sanitize(renderResult.svg, SANITIZE)
    : null;

  // The drawing arrived: from the room that was held to the diagram's size.
  useIsomorphicLayoutEffect(() => {
    const el = box.current;
    if (!el) {
      return;
    }
    if (!renderResult) {
      held.current = el.offsetHeight;
      return;
    }
    const from = held.current;
    held.current = 0;
    const to = el.offsetHeight;
    heights.set(text, to);
    if (!from || still() || !el.animate) {
      return;
    }
    if (Math.abs(to - from) >= 2) {
      el.animate(
        [
          {height: `${from}px`, overflow: 'clip'},
          {height: `${to}px`, overflow: 'clip'},
        ],
        {duration: 200, easing: EASE},
      );
    }
    if (ref.current) {
      ref.current.animate([{opacity: 0}, {opacity: 1}], {
        duration: 220,
        delay: 60,
        easing: 'ease-out',
        fill: 'backwards',
      });
    }
  }, [renderResult, text]);

  // Bind any interactive handlers mermaid attached (e.g. clickable nodes).
  useEffect(() => {
    if (renderResult) {
      renderResult.bindFunctions?.(ref.current);
    }
  }, [renderResult]);

  // The full-screen view opens from the diagram in the page.
  useIsomorphicLayoutEffect(() => {
    const stage = overlayRef.current;
    if (!expanded || !stage || still()) {
      return;
    }
    const f = flight(stage, ref.current && ref.current.querySelector('svg'));
    if (f) {
      stage.animate([f, AT_REST], {duration: OPEN_MS, easing: EASE});
    }
  }, [expanded]);

  // It goes back into the diagram, then leaves the page.
  const close = () => {
    const stage = overlayRef.current;
    if (closing.current) {
      return;
    }
    if (!stage || still() || !stage.getAnimations) {
      setExpanded(false);
      return;
    }
    stage.getAnimations().forEach((a) => a.cancel());
    const f = flight(stage, ref.current && ref.current.querySelector('svg'));
    if (!f) {
      setExpanded(false);
      return;
    }
    closing.current = true;
    if (overlay.current) {
      overlay.current.setAttribute('data-out', '');
    }
    const done = () => {
      closing.current = false;
      setExpanded(false);
    };
    const a = stage.animate([AT_REST, f], {
      duration: CLOSE_MS,
      easing: EASE,
      fill: 'forwards',
    });
    a.onfinish = done;
    a.oncancel = done;
  };

  // While expanded: rebind on the overlay copy, lock body scroll, close on Escape.
  useEffect(() => {
    if (!expanded || !renderResult) {
      return undefined;
    }
    if (overlayRef.current) {
      renderResult.bindFunctions?.(overlayRef.current);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      closing.current = false;
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, renderResult]);

  if (!renderResult) {
    const known = heights.get(text);
    return (
      <div
        ref={box}
        className="ia-mermaid"
        data-hold=""
        aria-hidden="true"
        style={known ? {minHeight: known} : undefined}
      />
    );
  }

  return (
    <div ref={box} className="ia-mermaid">
      <button
        type="button"
        className="ia-mermaid__expand"
        aria-label="View diagram full screen"
        data-ia-tip="Full screen"
        onClick={() => setExpanded(true)}>
        <ExpandIcon />
      </button>
      <div
        ref={ref}
        className={`${MermaidContainerClassName} ia-mermaid__diagram`}
        data-chips={hasChip(text) ? '' : undefined}
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{__html: safeSvg}}
      />
      {expanded && (
        <div
          ref={overlay}
          className="ia-mermaid-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Diagram, full screen view"
          onClick={close}>
          <button
            type="button"
            className="ia-mermaid-overlay__close"
            aria-label="Close full screen view"
            data-ia-tip="Close (Esc)"
            onClick={close}>
            <CloseIcon />
          </button>
          <div
            ref={overlayRef}
            className={`${MermaidContainerClassName} ia-mermaid-overlay__stage`}
            onClick={(e) => e.stopPropagation()}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{__html: safeSvg}}
          />
        </div>
      )}
    </div>
  );
}

function MermaidRenderer({value}) {
  // Until the font is there the box holds the diagram's room, as it does while Mermaid draws.
  return useFontReady() ? (
    <MermaidDrawing value={value} />
  ) : (
    <MermaidBox renderResult={null} text={value} />
  );
}

function MermaidDrawing({value}) {
  const dark = useColorMode().colorMode === 'dark';
  const siteConfig = useMermaidConfig();
  const config = useMemo(
    () => (dark ? {...siteConfig, theme: 'base', themeVariables: DARK_VARIABLES} : siteConfig),
    [siteConfig, dark],
  );
  const text = useMemo(() => (dark ? recolour(value) : value), [value, dark]);
  const renderResult = useMermaidRenderResult({text, config});
  // The room is kept by the diagram's own source, whatever the colour mode.
  return <MermaidBox renderResult={renderResult} text={value} />;
}

export default function Mermaid(props) {
  return (
    <ErrorBoundary
      fallback={(params) => <ErrorBoundaryErrorMessageFallback {...params} />}>
      <MermaidRenderer {...props} />
    </ErrorBoundary>
  );
}
