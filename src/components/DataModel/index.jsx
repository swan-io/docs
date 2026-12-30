import React, { useCallback, useState } from "react";
import Link from "@docusaurus/Link";
import { useWires, useDrawIn, useTrace, endsOf, box, head, Wires } from "@site/src/components/FlowMap/Graph";
import Icon from "@site/src/components/HowSwanWorks/icons";
import NODES from "./nodes.json";
import STORY from "./story.json";

// DOC-1883: the Swan data model. Every object is a card that opens the page
// that owns it, each product is a zone, and the links are written in words.
// Over the diagram, a walk in five steps builds it in the order things happen;
// under it, a line reads the links of the card under the pointer.
//
// The objects live in nodes.json and the walk in story.json: the Markdown copy
// of the page reads both (plugins/md-mirror/mdToMarkdown.mjs). Cards, wires,
// and the trace are the parts of the concept diagrams (FlowMap/Graph.jsx).
// Cards and words sit on a CSS grid, written on the server; only the wires and
// the zones are measured in the browser. In a narrow column the grid becomes an
// indented list, in the order of nodes.json (container query in ia-how.css).

// `at` says where the words go: "h" between two cards of a row (the verb over
// the wire, the count under it), "v" beside a wire that goes down, "left" the
// same on its other side. `tree` marks the links that the list writes.
const LINKS = [
  { from: "onboarding", to: "holder", verb: "creates", count: "one at most", at: "h", tree: true },
  { from: "holder", to: "account", verb: "owns", count: "one or more", at: "left", tree: true },
  { from: "account", to: "iban", verb: "has", count: "one or more", at: "h", tree: true },
  { from: "account", to: "membership", verb: "has", count: "one or more", at: "h", tree: true },
  { from: "membership", to: "card", verb: "gets", count: "any number", at: "v", tree: true },
  { from: "payment", to: "transaction", verb: "creates", count: "one or more", at: "h", tree: true },
  { from: "user", to: "membership", verb: "has", count: "any number", at: "v" },
  { from: "account", to: "transaction", verb: "has", count: "any number", at: "v" },
  { from: "iban", to: "transaction", verb: "used for", at: "elbow" },
  { from: "card", to: "transaction", verb: "used for", count: "any number", at: "h" },
];
const BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));
const ICON = { onboarding: "onb", membership: "mem", payment: "pay", transaction: "txn" };
const ZONES = { accounts: "onboarding", users: "user", payments: "payment", cards: "card" };
const WHO = { you: "You", user: "Your user", swan: "Swan" };
const area = (n) => n.section.toLowerCase();

// ---------- measured in the browser ----------
const PAD = 14;
const R = 14;
const round = (l, t, r, b) =>
  `M${l + R},${t} H${r - R} Q${r},${t} ${r},${t + R} V${b - R} Q${r},${b} ${r - R},${b} H${l + R} Q${l},${b} ${l},${b - R} V${t + R} Q${l},${t} ${l + R},${t}Z`;

// The zone of Accounts is an L: its second row is one card wider than its first.
function zonePaths(b) {
  const l = b.onboarding.l - PAD;
  const t = b.onboarding.t - PAD;
  const xm = b.holder.r + PAD;
  const ym = b.membership.t - PAD;
  const r = b.membership.r + PAD;
  const e = b.membership.b + PAD;
  return {
    accounts: `M${l + R},${t} H${xm - R} Q${xm},${t} ${xm},${t + R} V${ym - R} Q${xm},${ym} ${xm + R},${ym} H${r - R} Q${r},${ym} ${r},${ym + R} V${e - R} Q${r},${e} ${r - R},${e} H${l + R} Q${l},${e} ${l},${e - R} V${t + R} Q${l},${t} ${l + R},${t}Z`,
    users: round(b.user.l - PAD, b.user.t - PAD, b.user.r + PAD, b.user.b + PAD),
    payments: round(b.payment.l - PAD, b.payment.t - PAD, b.transaction.r + PAD, b.transaction.b + PAD),
    cards: round(b.card.l - PAD, b.card.t - PAD, b.card.r + PAD, b.card.b + PAD),
  };
}

function linkPaths(link, a, b) {
  if (link.at === "h") {
    const s = b.l > a.r ? 1 : -1;
    const x = s > 0 ? b.l - 3 : b.r + 3;
    return [`M${s > 0 ? a.r : a.l},${a.cy} H${x}`, head(x, a.cy, s, 0)];
  }
  const y = b.t - 3;
  if (link.at === "elbow") {
    const x = b.l + 30;
    const m = (a.b + b.t) / 2;
    return [`M${a.cx},${a.b} V${m - 8} Q${a.cx},${m} ${a.cx + 8},${m} H${x - 8} Q${x},${m} ${x},${m + 8} V${y}`, head(x, y, 0, 1)];
  }
  return [`M${a.cx},${a.b} V${y}`, head(a.cx, y, 0, 1)];
}

function measure(el) {
  const b = {};
  for (const n of NODES) {
    if (!el(n.id)) return [];
    b[n.id] = box(el(n.id));
  }
  const wires = LINKS.map((l, i) => {
    const [d, tip] = linkPaths(l, b[l.from], b[l.to]);
    return { i, paths: [{ d, kind: "base" }, { d, kind: "hi" }, tip] };
  });
  wires.push({ i: "zones", zones: zonePaths(b), paths: [] });
  return wires;
}

// ---------- the walk ----------
function Walk({ at, go }) {
  const step = STORY[at - 1];
  const last = at === STORY.length;
  return (
    <div className="hw-walk">
      <div className="hw-walk__s" role="group" aria-label="Steps of the diagram">
        <span className="hw-walk__bar"><i style={{ width: at ? `${((at - 1) / (STORY.length - 1)) * 100}%` : 0 }} /></span>
        {STORY.map((s, i) => (
          <button
            key={s.title}
            type="button"
            className={i + 1 < at ? "is-done" : i + 1 === at ? "is-at" : undefined}
            aria-current={i + 1 === at ? "step" : undefined}
            onClick={() => go(i + 1)}
          >
            <span>{i + 1}</span>
            {s.title}
          </button>
        ))}
      </div>
      <div className="hw-walk__b">
        <p aria-live="polite">
          {step ? (
            <>
              <em className={`hw-who--${step.who}`}>{WHO[step.who]}</em> {step.text}
            </>
          ) : (
            "Five steps, from sign-up to first payment. The diagram builds itself as you go."
          )}
        </p>
        <button type="button" className="hw-walk__n" onClick={() => go(last ? 0 : at + 1)}>
          {last ? "Show it all" : at ? "Next" : "Start"}
          {last ? null : <Icon name="arrow" />}
        </button>
      </div>
    </div>
  );
}

export default function DataModel() {
  const rootRef = React.useRef(null);
  const gridRef = React.useRef(null);
  const [at, setAt] = useState(0);
  const [measured, svgRef] = useWires(gridRef, measure);
  const drawing = useDrawIn(rootRef);
  const linksOf = useCallback((id) => endsOf(LINKS, id), []);
  const [trace, handlers] = useTrace(linksOf);

  const wires = measured.filter((w) => w.i !== "zones");
  const zones = (measured.find((w) => w.i === "zones") || {}).zones;
  // While the walk is on, it decides what shows: the trace waits.
  const walking = at > 0;
  const lit = walking ? null : trace;
  const seen = new Set(STORY.slice(0, at).flatMap((s) => s.adds));
  const fresh = new Set(walking ? STORY[at - 1].adds : []);
  const nodeState = (id) => (walking ? (fresh.has(id) ? " is-new" : seen.has(id) ? "" : " is-ghost") : "");
  const linkState = (l) => {
    if (!walking) return "";
    if (!seen.has(l.from) || !seen.has(l.to)) return " is-ghost";
    return fresh.has(l.from) || fresh.has(l.to) ? " is-new" : "";
  };

  return (
    <div className={`hw hw-model flowmap-model${walking ? "" : drawing}${lit ? " is-tracing" : ""}${walking ? " is-walking" : ""}`} ref={rootRef}>
      <Walk at={at} go={setAt} />
      <div className="hw-map" ref={gridRef} role="group" aria-label="Swan data model. Each box links to the page of that object." {...handlers}>
        <svg className="hw-zones" aria-hidden="true">
          {zones ? Object.entries(zones).map(([k, d]) => <path key={k} className={`hw-a--${k}`} d={d} />) : null}
        </svg>
        <Wires wires={wires} svgRef={svgRef} lit={lit && lit.links} stateOf={(i) => linkState(LINKS[i])} />
        {Object.entries(ZONES).map(([k, first]) => (
          <Link key={k} className={`hw-z hw-a--${k}`} to={`/${k}`} style={{ gridRow: 2 * BY_ID[first].row - 1, gridColumn: 2 * BY_ID[first].col - 1 }}>
            {BY_ID[first].section}
          </Link>
        ))}
        {NODES.map((n, o) => {
          const i = LINKS.findIndex((l) => l.tree && l.to === n.id);
          return (
            <React.Fragment key={n.id}>
              {i >= 0 ? <Words link={LINKS[i]} depth={n.depth} state={linkState(LINKS[i])} on={lit && lit.links.has(i)} /> : null}
              <Link
                className={`flowmap-card hw-c hw-a--${area(n)}${n.main ? " flowmap-card--main" : ""}${lit && lit.ids.has(n.id) ? " is-on" : ""}${lit && lit.at === n.id ? " is-at" : ""}${nodeState(n.id)}`}
                to={n.to}
                data-id={n.id}
                style={{ gridRow: 2 * n.row - 1, gridColumn: 2 * n.col - 1, "--o": o, "--d": n.depth }}
              >
                <span className="hw-c__h">
                  <span className="hw-c__i"><Icon name={ICON[n.id] || n.id} /></span>
                  <span className="flowmap-card__t">{n.label}</span>
                </span>
                <span className="flowmap-card__d">{n.desc}</span>
              </Link>
            </React.Fragment>
          );
        })}
        {LINKS.map((l, i) => (l.tree ? null : <Words key={i} link={l} state={linkState(l)} on={lit && lit.links.has(i)} />))}
      </div>
      <div className="hw-say" aria-hidden="true">
        <span className="hw-say__i"><Icon name="text" /></span>
        <span>{trace ? BY_ID[trace.at].say : "Point at a box to read its links as sentences."}</span>
      </div>
    </div>
  );
}

function Words({ link, depth, state, on }) {
  const a = BY_ID[link.from];
  const b = BY_ID[link.to];
  const across = link.at === "h";
  const style = across
    ? { gridRow: 2 * a.row - 1, gridColumn: 2 * Math.min(a.col, b.col) }
    : { gridRow: 2 * a.row, gridColumn: 2 * a.col - 1 };
  return (
    <span className={`hw-st hw-st--${link.at}${link.tree ? "" : " hw-st--extra"}${on ? " is-on" : ""}${state}`} style={{ ...style, "--d": depth }}>
      <b>{link.verb}</b>
      {link.count ? <i>{link.count}</i> : null}
    </span>
  );
}
