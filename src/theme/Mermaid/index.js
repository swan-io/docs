/**
 * Swizzle (eject) of @theme/Mermaid.
 *
 * Adds a zoom affordance to every Mermaid diagram: a hover-revealed "full screen"
 * button (top right) that opens the diagram in a full-viewport overlay so large
 * sequence/flow diagrams stay readable. Close with the button, Escape, or a
 * backdrop click. All styling lives in src/css/ia-shell.css (per the styles.css
 * guardrail); the render path mirrors the upstream component.
 */
import React, {useEffect, useMemo, useRef, useState} from 'react';
import ErrorBoundary from '@docusaurus/ErrorBoundary';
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

// Dark mode (30 December 2026). Mermaid takes plain hex values, so the palette
// of src/css/ia-dark.css is repeated here: keep the two in step.
const DARK = {
  card: '#17151c', // the page card
  raise: '#1e1c26',
  line: '#3b3944',
  accent: '#8166c4',
  text: '#e8e7e8',
  muted: '#8f8e91',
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
  sequenceNumberColor: DARK.card,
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
// is a solid chip and stays as written.
const STYLE_LINE = /^(\s*(?:style|classDef)\s+\S+\s+)(.*)$/gm;
function recolour(text) {
  return text.replace(STYLE_LINE, (whole, head, props) => {
    const fill = /fill:\s*(#[0-9a-f]{3,6})\b/i.exec(props);
    const stroke = /stroke:\s*(#[0-9a-f]{3,6})\b/i.exec(props);
    if (!fill || !HEX.test(fill[1]) || (stroke && !HEX.test(stroke[1]))) return whole;
    if (stroke && rgb(fill[1]).join() === rgb(stroke[1]).join()) return whole;
    const ink = stroke ? stroke[1] : fill[1];
    const line = `stroke:${mix(ink, '#ffffff', 0.72)}`;
    let out = props.replace(fill[0], `fill:${DARK.card}`);
    out = stroke ? out.replace(stroke[0], line) : `${out},${line}`;
    if (!/stroke-width:/i.test(out)) out += ',stroke-width:1.5px';
    out = out.replace(/(^|,)(\s*)color:\s*#[0-9a-f]{3,6}\b/i, `$1$2color:${DARK.text}`);
    return head + out;
  });
}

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

function MermaidRenderResult({renderResult}) {
  const ref = useRef(null);
  const overlayRef = useRef(null);
  const [expanded, setExpanded] = useState(false);

  // foreignObject is not in DOMPurify's SVG profile but Mermaid uses it to
  // render HTML labels (e.g. nodes containing <br/>). Adding it here lets
  // DOMPurify still sanitize the HTML inside it via its HTML rules.
  const safeSvg = DOMPurify.sanitize(renderResult.svg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    ADD_TAGS: ['foreignObject'],
  });

  // Bind any interactive handlers mermaid attached (e.g. clickable nodes).
  useEffect(() => {
    renderResult.bindFunctions?.(ref.current);
  }, [renderResult]);

  // While expanded: rebind on the overlay copy, lock body scroll, close on Escape.
  useEffect(() => {
    if (!expanded) {
      return undefined;
    }
    if (overlayRef.current) {
      renderResult.bindFunctions?.(overlayRef.current);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setExpanded(false);
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [expanded, renderResult]);

  return (
    <div className="ia-mermaid">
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
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{__html: safeSvg}}
      />
      {expanded && (
        <div
          className="ia-mermaid-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Diagram, full screen view"
          onClick={() => setExpanded(false)}>
          <button
            type="button"
            className="ia-mermaid-overlay__close"
            aria-label="Close full screen view"
            data-ia-tip="Close (Esc)"
            onClick={() => setExpanded(false)}>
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
  const dark = useColorMode().colorMode === 'dark';
  const siteConfig = useMermaidConfig();
  const config = useMemo(
    () => (dark ? {...siteConfig, theme: 'base', themeVariables: DARK_VARIABLES} : siteConfig),
    [siteConfig, dark],
  );
  const text = useMemo(() => (dark ? recolour(value) : value), [value, dark]);
  const renderResult = useMermaidRenderResult({text, config});
  if (renderResult === null) {
    return null;
  }
  return <MermaidRenderResult renderResult={renderResult} />;
}

export default function Mermaid(props) {
  return (
    <ErrorBoundary
      fallback={(params) => <ErrorBoundaryErrorMessageFallback {...params} />}>
      <MermaidRenderer {...props} />
    </ErrorBoundary>
  );
}
