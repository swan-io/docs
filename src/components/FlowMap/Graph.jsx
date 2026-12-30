import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import useIsBrowser from '@docusaurus/useIsBrowser';

/**
 * FlowMap, graph mode: concept diagrams that teach a relationship (DOC-1884).
 * One set of parts (a card, the words on a link, a wire) draws three layouts:
 *
 *   map        the model of a product. A backbone across, each step with a verb
 *              and a count, and each concept under the card it belongs to.
 *   outline    the same model top to bottom on a concepts hub, with every page
 *              of each concept as a link beside it.
 *   lifecycle  a status strip with every transition and what triggers it.
 *
 * Cards and words are plain HTML, written on the server and read in order by a
 * screen reader. Only the wires need the browser: they are measured from the
 * cards and drawn in an SVG layer behind them. In a narrow column the wires go
 * and the diagram reads as an indented list (container query in ia-shell.css).
 *
 * Motion: the diagram draws itself in once, then a card under the pointer or
 * the keyboard focus lights its links and dims the rest. Both are off under
 * prefers-reduced-motion (the CSS holds the animations).
 *
 * The parts exported here also draw the Swan data model (src/components/DataModel).
 */

const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// ---------- wires ----------
// Offsets, never client rects: a rect skews while a card animates or is moved
// by a transform, and the wire would land beside the card.
export const box = (e) => ({
  l: e.offsetLeft,
  t: e.offsetTop,
  r: e.offsetLeft + e.offsetWidth,
  b: e.offsetTop + e.offsetHeight,
  cx: e.offsetLeft + e.offsetWidth / 2,
  cy: e.offsetTop + e.offsetHeight / 2,
});
// A wire is its base line, plus a second line that runs along it while the link
// is lit, for a link that has a direction.
const line = (d, flow) => (flow ? [{ d, kind: 'base' }, { d, kind: 'hi' }] : [{ d, kind: 'base' }]);
// A chevron whose tip is at x,y, pointing along dx,dy.
export const head = (x, y, dx, dy) => ({
  d: `M${x - dx * 6 - dy * 4.5},${y - dy * 6 - dx * 4.5} L${x},${y} L${x - dx * 6 + dy * 4.5},${y - dy * 6 + dx * 4.5}`,
  kind: 'head',
});
// Down from x1,y1 to the level y2, then across to x2 (a rounded elbow).
function elbow(x1, y1, x2, y2) {
  const s = x2 > x1 ? 1 : -1;
  const r = Math.min(8, Math.abs(x2 - x1), Math.abs(y2 - y1));
  return `M${x1},${y1} V${y2 - r} Q${x1},${y2} ${x1 + s * r},${y2} H${x2}`;
}
// Down from x1,y1 to a shared level, across, then down to x2,y2.
function busPath(x1, y1, by, x2, y2) {
  if (Math.abs(x2 - x1) < 1) return `M${x1},${y1} V${y2}`;
  const s = x2 > x1 ? 1 : -1;
  const r = Math.min(8, Math.abs(x2 - x1) / 2);
  return `M${x1},${y1} V${by - r} Q${x1},${by} ${x1 + s * r},${by} H${x2 - s * r} Q${x2},${by} ${x2},${by + r} V${y2}`;
}

const WIRE_CLASS = {
  base: 'flowmap-wire__base',
  hi: 'flowmap-wire__hi flowmap-wire__flow',
  head: 'flowmap-wire__head',
};

// `stateOf(key)` adds a class to a wire (the walk of the data model).
export function Wires({ wires, svgRef, lit, stateOf }) {
  return (
    <svg className="flowmap-wires" aria-hidden="true" ref={svgRef}>
      {wires.map((w, n) => (
        <g key={n} className={`flowmap-wire${lit && lit.has(w.i) ? ' is-on' : ''}${stateOf ? stateOf(w.i) : ''}`} style={{ '--i': n }}>
          {w.paths.map((p, k) =>
            p.dot ? (
              <circle key={k} className="flowmap-wire__dot" cx={p.dot[0]} cy={p.dot[1]} r="2.6" />
            ) : (
              <path key={k} className={WIRE_CLASS[p.kind]} d={p.d} pathLength={p.kind === 'base' ? 1 : undefined} />
            ),
          )}
        </g>
      ))}
    </svg>
  );
}

// Measures the cards and keeps the wires in step with the size of the diagram.
// `compute(el, grid)` returns the wires; `el(id)` is the card of a node.
export function useWires(gridRef, compute) {
  const svgRef = useRef(null);
  const last = useRef('[]');
  const [wires, setWires] = useState([]);
  useIsoLayoutEffect(() => {
    const grid = gridRef.current;
    const svg = svgRef.current;
    if (!grid || !svg) return undefined;
    let alive = true;
    const draw = () => {
      if (!alive) return;
      let next = [];
      // The narrow layout hides the wire layer: nothing to measure.
      if (window.getComputedStyle(svg).display !== 'none') {
        const cards = {};
        grid.querySelectorAll('.flowmap-card').forEach((e) => {
          cards[e.dataset.id] = e;
        });
        next = compute((id) => cards[id], grid);
      }
      const key = JSON.stringify(next);
      if (key !== last.current) {
        last.current = key;
        setWires(next);
      }
    };
    draw();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null;
    if (ro) ro.observe(grid);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw, () => {});
    return () => {
      alive = false;
      if (ro) ro.disconnect();
    };
  }, [gridRef, compute]);
  return [wires, svgRef];
}

// The diagram draws itself in once, when it comes into view. On a page the
// server wrote, a diagram already on screen keeps its cards still and draws
// only its wires: the cards were painted before this code ran, and hiding them
// to animate them back would blink.
export function useDrawIn(figRef) {
  const isBrowser = useIsBrowser();
  const serverPainted = useRef(!isBrowser);
  const [phase, setPhase] = useState('');
  useIsoLayoutEffect(() => {
    const fig = figRef.current;
    if (!fig || typeof IntersectionObserver === 'undefined') return undefined;
    let timer;
    const run = (what) => {
      setPhase(what);
      timer = setTimeout(() => setPhase(''), 2600);
    };
    const r = fig.getBoundingClientRect();
    const onScreen = r.top < window.innerHeight && r.bottom > 0;
    let io;
    if (onScreen) run(serverPainted.current ? 'wires' : 'all');
    else {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          run('all');
        },
        { threshold: 0.15 },
      );
      io.observe(fig);
    }
    return () => {
      if (io) io.disconnect();
      clearTimeout(timer);
    };
  }, [figRef]);
  if (phase === 'all') return ' is-drawing';
  if (phase === 'wires') return ' is-drawing is-drawing--wires';
  return '';
}

// A card under the pointer or the focus lights its links. `linksOf(id)` returns
// { links: Set of wire keys, ids: Set of node ids } for the card `id`.
export function useTrace(linksOf) {
  const [trace, setTrace] = useState(null);
  const enter = (e) => {
    const card = e.target && e.target.closest ? e.target.closest('.flowmap-card') : null;
    if (!card) return;
    const id = card.dataset.id;
    setTrace((t) => (t && t.at === id ? t : { at: id, ...linksOf(id) }));
  };
  const leave = () => setTrace(null);
  return [trace, { onPointerOver: enter, onFocus: enter, onPointerLeave: leave, onBlur: leave }];
}

export function endsOf(links, id) {
  const on = new Set();
  const ids = new Set();
  links.forEach((l, i) => {
    const ends = [...arr(l.from), ...arr(l.to)];
    if (!ends.includes(id)) return;
    on.add(i);
    ends.forEach((x) => ids.add(x));
  });
  return { links: on, ids };
}

// ---------- a card ----------
function ModelCard({ node, variant = [], rel, trace, style, order, depth }) {
  const on = trace && trace.ids.has(node.id);
  const at = trace && trace.at === node.id;
  const cls = ['flowmap-card', ...variant.filter(Boolean).map((v) => `flowmap-card--${v}`), on || at ? 'is-on' : '', at ? 'is-at' : '']
    .filter(Boolean)
    .join(' ');
  const css = { ...style };
  if (order != null) css['--o'] = order;
  if (depth != null) css['--d'] = depth;
  const body = (
    <>
      {rel ? <span className="flowmap-card__rel">{rel}</span> : null}
      <span className="flowmap-card__t">{node.title}</span>
      {node.desc ? <span className="flowmap-card__d">{node.desc}</span> : null}
    </>
  );
  // A card with no page of its own still takes the focus, so the keyboard can
  // trace its links.
  return node.to ? (
    <Link className={cls} to={node.to} data-id={node.id} style={css}>{body}</Link>
  ) : (
    <div className={cls} data-id={node.id} tabIndex={0} style={css}>{body}</div>
  );
}

// ---------------------------------------------------------------------------
// map
// spec: { cols, gap, nodes: [{ id, title, to, desc, row, col, span, kind, wide, rel }],
//         links: [{ type, from, to, verb, count, link: { text, to }, say }] }
//   node.kind  "main" (on the backbone) or "outside" (another product: dashed, no link)
//   node.rel   the words over the title of a card that hangs off another
//   node.wide  the stack the card sits in also takes the link column to its right
//   node.span  columns the card takes (a card shared by several is centred under them)
//   link.type  "flow": a backbone step, an arrow with its verb and count
//              "rail": cards that hang off one card, stacked under it
//              "bus":  one branch shared by several cards, or fanning out to several
//   link.say   the link as one sentence, for the .md copy of the page
// ---------------------------------------------------------------------------
function layoutMap(spec) {
  const nodes = spec.nodes || [];
  const links = spec.links || [];
  const cols = spec.cols || Math.max(1, ...nodes.map((n) => n.col + (n.span || 1) - 1));
  const byId = {};
  let rows = 0;
  nodes.forEach((n) => {
    byId[n.id] = n;
    rows = Math.max(rows, n.row);
  });
  const inset = new Set();
  links.forEach((l) => {
    if (l.type === 'rail') arr(l.to).forEach((t) => inset.add(t));
  });

  // Tracks: a column per card with a link column between, a row per tier with a
  // connector row between.
  const colT = [];
  for (let c = 1; c <= cols; c += 1) {
    colT.push('minmax(0, 1fr)');
    if (c < cols) colT.push(`${spec.gap || 84}px`);
  }
  const rowT = [];
  for (let r = 1; r <= rows; r += 1) {
    rowT.push('auto');
    if (r === rows) break;
    let h = 10;
    links.forEach((l) => {
      if (l.type === 'bus' && byId[arr(l.from)[0]].row === r) h = Math.max(h, l.verb ? 52 : 30);
      if (l.type === 'rail' && byId[l.from].row === r) h = Math.max(h, 20);
    });
    rowT.push(`${h}px`);
  }

  // Reading order, which is also the order in a narrow column: a card, what
  // hangs off it, then its link to the next card.
  const items = [];
  const seen = {};
  let order = 0;
  const place = (row, col, span) => ({ gridRow: String(row), gridColumn: `${col} / span ${span}` });
  const card = (id, depth) => {
    seen[id] = true;
    const item = { t: 'card', node: byId[id], depth, order };
    order += 1;
    return item;
  };
  const emit = (id, depth) => {
    if (seen[id]) return;
    const n = byId[id];
    const self = card(id, depth);
    self.style = place(2 * n.row - 1, 2 * n.col - 1, 2 * (n.span || 1) - 1);
    items.push(self);
    let stack = null;
    links.forEach((l, i) => {
      // A branch shared by several cards comes after the last of them.
      if (l.type === 'flow' || arr(l.from).slice(-1)[0] !== id) return;
      if (l.type === 'rail') {
        // What hangs off a card is one stack under it, with its own rhythm:
        // rows shared across columns would space the cards unevenly.
        arr(l.to).forEach((t) => {
          if (seen[t]) return;
          const c = byId[t];
          if (!stack) {
            stack = {
              t: 'stack',
              key: `stack-${id}`,
              style: { gridRow: `${2 * c.row - 1} / ${2 * rows}`, gridColumn: `${2 * c.col - 1} / span ${c.wide && c.col < cols ? 2 : 1}` },
              cards: [],
            };
            items.push(stack);
          }
          stack.cards.push(card(t, depth + 1));
        });
        return;
      }
      if (l.verb) {
        const cs = arr(l.from).map((f) => byId[f].col);
        const lo = Math.min(...cs);
        const hi = Math.max(...cs);
        items.push({ t: 'pill', i, link: l, depth: depth + 1, order, style: place(2 * n.row, 2 * lo - 1, 2 * (hi - lo) + 1) });
      }
      arr(l.to).forEach((t) => emit(t, depth + 1));
    });
    links.forEach((l, i) => {
      if (l.type !== 'flow' || l.from !== id) return;
      const b = byId[l.to];
      items.push({ t: 'step', i, link: l, depth, order, style: place(2 * n.row - 1, 2 * Math.min(n.col, b.col), 1) });
      emit(l.to, depth);
    });
  };
  nodes.forEach((n) => {
    if (n.row === 1 && !links.some((l) => l.type === 'flow' && l.to === n.id)) emit(n.id, 0);
  });
  nodes.forEach((n) => emit(n.id, 0));

  return { items, links, inset, cols, grid: { gridTemplateColumns: colT.join(' '), gridTemplateRows: rowT.join(' ') } };
}

function mapWires(links, el) {
  const out = [];
  links.forEach((l, i) => {
    const paths = [];
    if (l.type === 'flow') {
      const ea = el(l.from);
      const eb = el(l.to);
      if (ea && eb) {
        const a = box(ea);
        const b = box(eb);
        const y = a.cy;
        if (b.l > a.r) paths.push(...line(`M${a.r},${y} H${b.l - 3}`, true), head(b.l - 3, y, 1, 0));
        else paths.push(...line(`M${a.l},${y} H${b.r + 3}`, true), head(b.r + 3, y, -1, 0));
      }
    } else if (l.type === 'rail') {
      const ep = el(l.from);
      if (ep) {
        const p = box(ep);
        arr(l.to).forEach((t) => {
          const ec = el(t);
          if (!ec) return;
          const c = box(ec);
          paths.push(...line(elbow(p.l + 15, p.b, c.l, c.cy)));
        });
      }
    } else {
      const kids = arr(l.to).map(el).filter(Boolean).map(box);
      if (kids.length) {
        const by = Math.min(...kids.map((k) => k.t)) - 13;
        arr(l.from).forEach((f) => {
          const ep = el(f);
          if (!ep) return;
          const p = box(ep);
          kids.forEach((k) => paths.push(...line(busPath(p.cx, p.b, by, k.cx, k.t))));
        });
      }
    }
    out.push({ i, paths });
  });
  return out;
}

function ModelMap({ spec }) {
  const L = useMemo(() => layoutMap(spec), [spec]);
  const figRef = useRef(null);
  const gridRef = useRef(null);
  const compute = useCallback((el) => mapWires(L.links, el), [L]);
  const [wires, svgRef] = useWires(gridRef, compute);
  const drawing = useDrawIn(figRef);
  const [trace, handlers] = useTrace((id) => endsOf(L.links, id));
  const lit = (i) => (trace && trace.links.has(i) ? ' is-on' : '');

  const renderCard = (it) => {
    const n = it.node;
    const variant = [n.kind === 'main' && 'main', n.kind === 'outside' && 'out', L.inset.has(n.id) && 'inset', n.span > 1 && 'mid'];
    return <ModelCard key={n.id} node={n} variant={variant} rel={n.rel} trace={trace} style={it.style} order={it.order} depth={it.depth} />;
  };

  return (
    <figure
      ref={figRef}
      className={`flowmap flowmap-model flowmap-map${L.cols > 3 ? ' flowmap-map--tight' : ''}${trace ? ' is-tracing' : ''}${drawing}`}
    >
      <div className="flowmap-map__grid" ref={gridRef} style={L.grid} {...handlers}>
        {L.items.map((it) => {
          if (it.t === 'card') return renderCard(it);
          if (it.t === 'stack') {
            return (
              <div key={it.key} className="flowmap-stack" style={it.style}>
                {it.cards.map(renderCard)}
              </div>
            );
          }
          const css = { ...it.style, '--d': it.depth, '--o': it.order };
          if (it.t === 'pill') {
            return (
              <span key={`pill-${it.i}`} className={`flowmap-pill${lit(it.i)}`} style={css}>
                {it.link.verb}
                {it.link.link ? <> <Link to={it.link.link.to}>{it.link.link.text}</Link></> : null}
              </span>
            );
          }
          return (
            <span key={`step-${it.i}`} className={`flowmap-step${lit(it.i)}`} style={css}>
              <i className="flowmap-step__arrow" aria-hidden="true">↓</i>
              <b>{it.link.verb}</b>
              <i>{it.link.count || ''}</i>
            </span>
          );
        })}
        <Wires wires={wires} svgRef={svgRef} lit={trace && trace.links} />
      </div>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// outline
// spec: { nodes: [{ id, title, to, desc, pages: [{ title, to, desc }],
//                   next: { verb, count, say }, subs: [{ id, rel, title, to, desc, pages }] }] }
//   nodes      the backbone, top to bottom
//   node.next  the step to the node under it: a verb, a count, and the sentence
//              for the .md copy
//   node.subs  the concepts that hang off the node, each with its `rel` words
//   pages      every page of the concept, as links (with a line each when the
//              hub gives one)
// ---------------------------------------------------------------------------
function layoutOutline(nodes) {
  const rows = [];
  const links = [];
  let order = 0;
  const concept = (n, variant, rel) => {
    rows.push({ t: 'card', key: `card-${n.id}`, node: n, variant, rel, order });
    order += 1;
    rows.push({ t: 'pages', key: `pages-${n.id}`, of: n.id, inset: variant.includes('inset'), pages: n.pages || [], order });
  };
  nodes.forEach((m, k) => {
    const next = nodes[k + 1];
    concept(m, ['main']);
    (m.subs || []).forEach((s) => {
      rows.push({ t: 'gap', key: `gap-${s.id}` });
      concept(s, ['inset'], s.rel);
      links.push({ type: 'rail', from: m.id, to: s.id });
    });
    if (!next) return;
    if (m.next && m.next.verb) {
      rows.push({ t: 'flow', key: `flow-${m.id}`, i: links.length, next: m.next });
      links.push({ type: 'flow', from: m.id, to: next.id });
    } else rows.push({ t: 'gap', key: `gap-after-${m.id}`, tall: true });
  });
  return { rows, links };
}

function outlineWires(links, el) {
  const out = [];
  links.forEach((l, i) => {
    const ep = el(l.from);
    const ec = el(l.to);
    const paths = [];
    if (ep && ec) {
      const p = box(ep);
      const c = box(ec);
      if (l.type === 'rail') paths.push(...line(elbow(p.l + 15, p.b, c.l, c.cy)));
      else paths.push(...line(`M${p.l + 15},${p.b} V${c.t - 3}`, true), head(p.l + 15, c.t - 3, 0, 1));
    }
    out.push({ i, paths });
  });
  return out;
}

function PageLinks({ row, on }) {
  const said = row.pages.some((p) => p.desc);
  return (
    <div
      className={`flowmap-outline__pages${said ? ' flowmap-outline__pages--said' : ''}${row.inset ? ' flowmap-outline__pages--inset' : ''}${on ? ' is-on' : ''}`}
      style={{ '--o': row.order }}
    >
      {row.pages.length ? (
        <ul>
          {row.pages.map((p, j) => (
            <li key={j}>
              <Link to={p.to}>{p.title}</Link>
              {said && p.desc ? <> <span>{p.desc}</span></> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ModelOutline({ spec }) {
  const L = useMemo(() => layoutOutline(spec.nodes || []), [spec]);
  const figRef = useRef(null);
  const gridRef = useRef(null);
  const compute = useCallback((el) => outlineWires(L.links, el), [L]);
  const [wires, svgRef] = useWires(gridRef, compute);
  const drawing = useDrawIn(figRef);
  const [trace, handlers] = useTrace((id) => endsOf(L.links, id));

  return (
    <figure ref={figRef} className={`flowmap flowmap-model flowmap-outline${trace ? ' is-tracing' : ''}${drawing}`}>
      <div className="flowmap-outline__grid" ref={gridRef} {...handlers}>
        {L.rows.map((row) => {
          if (row.t === 'card') return <ModelCard key={row.key} node={row.node} variant={row.variant} rel={row.rel} trace={trace} order={row.order} />;
          if (row.t === 'pages') return <PageLinks key={row.key} row={row} on={trace && trace.ids.has(row.of)} />;
          if (row.t === 'gap') return <div key={row.key} className={`flowmap-outline__gap${row.tall ? ' flowmap-outline__gap--tall' : ''}`} />;
          return (
            <div key={row.key} className={`flowmap-outline__flow${trace && trace.links.has(row.i) ? ' is-on' : ''}`}>
              <b>{row.next.verb}</b>
              <i>{row.next.count || ''}</i>
            </div>
          );
        })}
        <Wires wires={wires} svgRef={svgRef} lit={trace && trace.links} />
      </div>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// lifecycle
// spec: { nodes: [{ id, title, desc, end }], starts: [{ to, when }],
//         edges: [{ from, to, when, say }] }
//   nodes   the statuses, in order. `end: true` marks the final status (amber).
//   edges   every transition, one way each: `when` is what triggers it, `say`
//           is the sentence for a narrow column and the .md copy. Two statuses
//           side by side pair their two transitions; a transition that skips a
//           status is drawn as an arc over the strip.
//   starts  the statuses an object can start in, each with when.
// ---------------------------------------------------------------------------
function layoutLife(spec) {
  const nodes = spec.nodes || [];
  const edges = spec.edges || [];
  const starts = spec.starts || [];
  const idx = {};
  nodes.forEach((n, i) => {
    idx[n.id] = i;
  });
  const cols = [];
  nodes.forEach((n, c) => {
    cols.push('minmax(0, 1fr)');
    if (c < nodes.length - 1) cols.push('minmax(4.6rem, 0.62fr)');
  });
  const col = (i) => 2 * i + 1;
  const pairs = [];
  const arcs = [];
  const wires = [];
  for (let g = 0; g < nodes.length - 1; g += 1) {
    const a = nodes[g].id;
    const b = nodes[g + 1].id;
    const fi = edges.findIndex((e) => e.from === a && e.to === b);
    const ki = edges.findIndex((e) => e.from === b && e.to === a);
    if (fi < 0 && ki < 0) continue;
    pairs.push({ g, fi, ki, keys: [fi, ki].filter((x) => x >= 0), style: { gridRow: '2', gridColumn: `${2 * g + 2} / span 1` } });
    if (fi >= 0) wires.push({ kind: 'fwd', from: a, to: b, i: fi, two: ki >= 0 });
    if (ki >= 0) wires.push({ kind: 'back', from: b, to: a, i: ki, two: fi >= 0 });
  }
  edges.forEach((e, i) => {
    if (Math.abs(idx[e.to] - idx[e.from]) < 2) return;
    const lo = Math.min(idx[e.from], idx[e.to]);
    const hi = Math.max(idx[e.from], idx[e.to]);
    arcs.push({ i, when: e.when, style: { gridRow: '1', gridColumn: `${col(lo)} / span ${2 * (hi - lo) + 1}` } });
    wires.push({ kind: 'arc', from: e.from, to: e.to, i });
  });
  starts.forEach((s, j) => wires.push({ kind: 'start', to: s.to, i: `s${j}` }));
  return {
    nodes,
    edges,
    starts,
    idx,
    pairs,
    arcs,
    wires,
    col,
    grid: { gridTemplateColumns: cols.join(' '), gridTemplateRows: arcs.length && !starts.length ? '38px auto' : 'auto auto' },
  };
}

function lifeWires(L, el, grid) {
  const out = [];
  L.wires.forEach((l) => {
    const eb = el(l.to);
    const ea = l.from ? el(l.from) : null;
    const paths = [];
    if (eb && (ea || l.kind === 'start')) {
      const b = box(eb);
      const a = ea ? box(ea) : null;
      if (l.kind === 'fwd') {
        const y = a.cy - (l.two ? 6 : 0);
        paths.push(...line(`M${a.r},${y} H${b.l - 3}`, true), head(b.l - 3, y, 1, 0));
      } else if (l.kind === 'back') {
        const y = a.cy + (l.two ? 6 : 0);
        paths.push(...line(`M${a.l},${y} H${b.r + 3}`, true), head(b.r + 3, y, -1, 0));
      } else if (l.kind === 'arc') {
        const label = grid.querySelector(`.flowmap-life__arc[data-i="${l.i}"]`);
        if (label) {
          const ly = label.offsetTop + label.offsetHeight / 2;
          const s = b.cx > a.cx ? 1 : -1;
          const x1 = a.cx + s * 18;
          const x2 = b.cx - s * 18;
          const r = 9;
          paths.push(
            ...line(`M${x1},${a.t} V${ly + r} Q${x1},${ly} ${x1 + s * r},${ly} H${x2 - s * r} Q${x2},${ly} ${x2},${ly + r} V${b.t - 3}`, true),
            head(x2, b.t - 3, 0, 1),
          );
        }
      } else {
        paths.push({ dot: [b.cx, b.t - 15] }, ...line(`M${b.cx},${b.t - 13} V${b.t - 3}`), head(b.cx, b.t - 3, 0, 1));
      }
    }
    out.push({ i: l.i, paths });
  });
  return out;
}

function ModelLife({ spec }) {
  const L = useMemo(() => layoutLife(spec), [spec]);
  const figRef = useRef(null);
  const gridRef = useRef(null);
  const compute = useCallback((el, grid) => lifeWires(L, el, grid), [L]);
  const [wires, svgRef] = useWires(gridRef, compute);
  const drawing = useDrawIn(figRef);
  // A status lights the transitions that enter or leave it.
  const [trace, handlers] = useTrace((id) => {
    const on = new Set();
    const ids = new Set();
    L.edges.forEach((e, i) => {
      if (e.from !== id && e.to !== id) return;
      on.add(i);
      ids.add(e.from);
      ids.add(e.to);
    });
    return { links: on, ids };
  });
  const lit = (keys) => (trace && keys.some((k) => trace.links.has(k)) ? ' is-on' : '');
  const titleOf = (id) => (L.nodes[L.idx[id]] || {}).title || id;

  return (
    <figure ref={figRef} className={`flowmap flowmap-model flowmap-life${trace ? ' is-tracing' : ''}${drawing}`}>
      <div className="flowmap-life__grid" ref={gridRef} style={L.grid} {...handlers}>
        {L.nodes.map((n, i) => (
          <ModelCard
            key={n.id}
            node={n}
            variant={[n.end ? 'final' : 'main']}
            rel={n.end ? 'Final status' : ''}
            trace={trace}
            order={i}
            style={{ gridRow: '2', gridColumn: `${L.col(i)} / span 1` }}
          />
        ))}
        {L.pairs.map((p) => (
          <span key={`when-${p.g}`} className={`flowmap-life__when${p.ki >= 0 ? '' : ' flowmap-life__when--one'}${lit(p.keys)}`} style={p.style}>
            <span>{p.fi >= 0 ? L.edges[p.fi].when : ''}</span>
            <span>{p.ki >= 0 ? L.edges[p.ki].when : ''}</span>
          </span>
        ))}
        {L.arcs.map((a) => (
          <span key={`arc-${a.i}`} className={`flowmap-life__arc${lit([a.i])}`} data-i={a.i} style={a.style}>{a.when}</span>
        ))}
        {L.starts.map((s, j) => (
          <span key={`start-${j}`} className="flowmap-life__start" style={{ gridRow: '1', gridColumn: `${L.col(L.idx[s.to])} / span 1` }}>{s.when}</span>
        ))}
        <Wires wires={wires} svgRef={svgRef} lit={trace && trace.links} />
      </div>
      {/* The narrow column has no room for the strip's labels: it lists them. */}
      <ul className="flowmap-life__list">
        {L.starts.map((s, j) => (
          <li key={`s${j}`}>Starts as {titleOf(s.to)}: {s.when}.</li>
        ))}
        {L.edges.map((e, i) => (
          <li key={i}>{e.say || `${titleOf(e.from)} to ${titleOf(e.to)}: ${e.when}.`}</li>
        ))}
      </ul>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// A spec that names a node that does not exist would throw while rendering, and
// take the whole page with it: say what is wrong in the error box instead.
// ---------------------------------------------------------------------------
export function graphProblem(spec) {
  const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
  if (!nodes.length) return 'a graph needs "nodes"';
  const ids = new Set();
  const all = spec.layout === 'outline' ? nodes.flatMap((n) => [n, ...(n.subs || [])]) : nodes;
  for (const n of all) {
    if (!n || !n.id || !n.title) return 'every node needs an "id" and a "title"';
    if (ids.has(n.id)) return `two nodes share the id "${n.id}"`;
    ids.add(n.id);
  }
  const known = (v) => arr(v).length > 0 && arr(v).every((id) => ids.has(id));
  if (spec.layout === 'map') {
    for (const n of nodes) {
      if (!Number.isInteger(n.row) || !Number.isInteger(n.col) || n.row < 1 || n.col < 1) return `node "${n.id}" needs a "row" and a "col" (whole numbers, from 1)`;
    }
    for (const [i, l] of (spec.links || []).entries()) {
      if (!['flow', 'rail', 'bus'].includes(l.type)) return `link ${i + 1}: "type" is "flow", "rail" or "bus"`;
      if (!known(l.from) || !known(l.to)) return `link ${i + 1} names a node that does not exist`;
      if (l.type !== 'bus' && Array.isArray(l.from)) return `link ${i + 1}: only a "bus" link starts from several nodes`;
      if (l.type === 'flow' && Array.isArray(l.to)) return `link ${i + 1}: a "flow" link goes to one node`;
    }
  }
  if (spec.layout === 'lifecycle') {
    for (const [i, e] of (spec.edges || []).entries()) {
      if (!ids.has(e.from) || !ids.has(e.to)) return `edge ${i + 1} names a status that does not exist`;
    }
    for (const s of spec.starts || []) {
      if (!ids.has(s.to)) return `a start names a status that does not exist ("${s.to}")`;
    }
  }
  return null;
}

export const GRAPH_LAYOUTS = { map: ModelMap, outline: ModelOutline, lifecycle: ModelLife };

export default function Graph(spec) {
  const Layout = GRAPH_LAYOUTS[spec.layout];
  if (!Layout) {
    return (
      <div className="flowmap flowmap--error">
        <strong>FlowMap:</strong> unknown graph layout "{String(spec.layout)}" (map, outline, or lifecycle)
      </div>
    );
  }
  const problem = graphProblem(spec);
  if (problem) {
    return (
      <div className="flowmap flowmap--error">
        <strong>FlowMap:</strong> {problem}
      </div>
    );
  }
  return <Layout spec={spec} />;
}
