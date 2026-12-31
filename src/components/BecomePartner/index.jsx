import React, { useMemo, useRef, useState } from "react";
import Link from "@docusaurus/Link";
import { useWires, useDrawIn, box, head, Wires } from "@site/src/components/FlowMap/Graph";
import Icon from "@site/src/components/HowSwanWorks/icons";

// DOC-1883: the blocks of /get-started/become-a-partner. The words stay in the
// page; these components only draw them:
//   <QuestionCards><QuestionCard icon title to>question</QuestionCard></QuestionCards>
//   <PartnerModel>
//     <ModelParty kind title say>line</ModelParty>              three: you, user, swan
//     <Contract between="you user" rate title>sentence</Contract>
//   </PartnerModel>                                             the triangle
//   <Rates><Rate n from to what>what it is based on</Rate></Rates>
//   <Commitments><Commitment between title>list</Commitment></Commitments>
//   <Operations><Operation icon title>list</Operation></Operations>
//   <CountryStep title><CountryOption label status page to>line</CountryOption></CountryStep>
// Every one has a renderer in plugins/md-mirror/mdToMarkdown.mjs. The styles
// are in src/css/ia-how.css, with the ones of How Swan works.

const WHO = { you: "You", user: "Your users", swan: "Swan" };
const items = (children) => React.Children.toArray(children).filter(React.isValidElement);

function Face({ kind, small }) {
  return <span className={`hw-ic hw-party--${kind}${small ? " hw-ic--s" : ""}`}><Icon name={kind} /></span>;
}
function Pair({ between }) {
  const [a, b] = between.split(" ");
  return (
    <span className="bp-pair" aria-hidden="true">
      <Face kind={a} small /><i /><Face kind={b} small />
    </span>
  );
}

// ---------- the six pages ----------
// `pairs`: two columns, for pages that go two by two (Protections).
export function QuestionCards({ pairs, children }) {
  return (
    <div className="hw">
      <div className={`bp-six${pairs ? " bp-six--pairs" : ""}`}>{children}</div>
    </div>
  );
}
export function QuestionCard({ icon, title, to, children }) {
  return (
    <Link className="bp-q" to={to}>
      <span className="hw-ic"><Icon name={icon} /></span>
      <b>{children}</b>
      <small>{title}</small>
    </Link>
  );
}

// ---------- the triangle ----------
// Only props: PartnerModel reads them and draws the parts itself.
export function ModelParty() {
  return null;
}
export function Contract() {
  return null;
}

const GAP = 4;
const BEND = 14;
// The links, in the order of the contracts on the page: you and your users,
// your users and Swan, you and Swan. Every one goes both ways.
function measure(el) {
  if (!["you", "user", "swan"].every(el)) return [];
  const [y, u, s] = ["you", "user", "swan"].map((k) => box(el(k)));
  const wire = (i, d, ...tips) => ({ i, paths: [{ d, kind: "base" }, { d, kind: "hi" }, ...tips] });
  return [
    wire("you user", `M${u.cx},${u.t - GAP} V${y.cy + BEND} Q${u.cx},${y.cy} ${u.cx + BEND},${y.cy} H${y.l - GAP}`, head(y.l - GAP, y.cy, 1, 0), head(u.cx, u.t - GAP, 0, 1)),
    wire("user swan", `M${u.r + GAP},${u.cy} H${s.l - GAP}`, head(s.l - GAP, s.cy, 1, 0), head(u.r + GAP, u.cy, -1, 0)),
    wire("you swan", `M${y.r + GAP},${y.cy} H${s.cx - BEND} Q${s.cx},${y.cy} ${s.cx},${y.cy + BEND} V${s.t - GAP}`, head(s.cx, s.t - GAP, 0, 1), head(y.r + GAP, y.cy, -1, 0)),
  ];
}

export function PartnerModel({ children }) {
  const rootRef = useRef(null);
  const gridRef = useRef(null);
  const [wires, svgRef] = useWires(gridRef, measure);
  const drawing = useDrawIn(rootRef);
  const [at, setAt] = useState(null);
  const all = items(children);
  const parties = all.filter((c) => c.props.kind);
  const contracts = all.filter((c) => c.props.between);

  // A party lights its two contracts, a contract its two parties.
  const lit = useMemo(() => {
    if (!at) return null;
    const keys = ["you user", "user swan", "you swan"].filter((k) => k === at || k.split(" ").includes(at));
    return { links: new Set(keys), ids: new Set(at.includes(" ") ? at.split(" ") : [at]) };
  }, [at]);
  const find = (e) => {
    const t = e.target.closest ? e.target.closest("[data-at]") : null;
    if (t) setAt(t.dataset.at);
  };
  const clear = () => setAt(null);
  const party = parties.find((p) => p.props.kind === at);
  const contract = contracts.find((c) => c.props.between === at);
  const on = (yes) => (lit && yes ? " is-on" : "");

  return (
    <div className="hw" ref={rootRef}>
      <div className={`bp-tri flowmap-model${drawing}${lit ? " is-tracing" : ""}`} ref={gridRef} onPointerOver={find} onFocus={find} onPointerLeave={clear} onBlur={clear}>
        <Wires wires={wires} svgRef={svgRef} lit={lit && lit.links} />
        {parties.map(({ props: p }) => (
          <div key={p.kind} className={`flowmap-card bp-n bp-n--${p.kind} hw-party--${p.kind}${on(lit && lit.ids.has(p.kind))}`} data-id={p.kind} data-at={p.kind} tabIndex={0}>
            <Face kind={p.kind} />
            <span className="bp-n__b">
              <span className="flowmap-card__t">{p.title}</span>
              <span className="flowmap-card__d">{p.children}</span>
            </span>
          </div>
        ))}
        {contracts.map(({ props: c }) => (
          <div key={c.between} className={`bp-t bp-t--${c.between.replace(" ", "-")}${on(lit && lit.links.has(c.between))}`} data-at={c.between} tabIndex={0}>
            <span>{c.title}</span>
            <em>Rate {c.rate}</em>
          </div>
        ))}
        {/* on a phone the triangle is a loop, which ends where it began */}
        <div className="bp-back" aria-hidden="true"><Face kind="you" small /><b>{WHO.you}</b></div>
      </div>
      <div className="hw-say" aria-live="polite">
        <span className="hw-say__i"><Icon name="text" /></span>
        <div>{party ? party.props.say : contract ? contract.props.children : "Point at a party or a contract to read what it means."}</div>
      </div>
    </div>
  );
}

// ---------- the three rates ----------
export function Rates({ children }) {
  return (
    <div className="hw">
      <div className="bp-flows">{children}</div>
    </div>
  );
}
export function Rate({ n, from, to, what, children }) {
  return (
    <div className="bp-flow">
      <Face kind={from} small />
      <b>{WHO[from]}</b>
      <span className="bp-flow__l"><em>Rate {n}</em></span>
      <Face kind={to} small />
      <b>{WHO[to]}</b>
      <span className="bp-flow__w">
        {what}
        <small>Based on {children}</small>
      </span>
    </div>
  );
}

// ---------- who commits to what ----------
export function Commitments({ children }) {
  return (
    <div className="hw">
      <div className="bp-cols">{children}</div>
    </div>
  );
}
export function Commitment({ between, title, children }) {
  return (
    <div className={`hw-party bp-col hw-party--${{ "you user": "you", "user swan": "user", "you swan": "swan" }[between]}`}>
      <Pair between={between} />
      <b>{title}</b>
      {children}
    </div>
  );
}

// ---------- the operations, by what the partner does ----------
export function Operations({ children }) {
  return (
    <div className="hw">
      <div className="bp-verbs">{children}</div>
    </div>
  );
}
export function Operation({ icon, title, children }) {
  return (
    <div className="bp-verb">
      <span className="hw-ic hw-ic--s"><Icon name={icon} /></span>
      <b>{title}</b>
      <div>{children}</div>
    </div>
  );
}

// ---------- the next step, by country ----------
export function CountryStep({ title, children }) {
  const [at, setAt] = useState(0);
  const options = items(children);
  return (
    <div className="hw">
      <div className="bp-where">
        <div className="bp-where__q">
          <b>{title}</b>
          <div className="bp-sw" role="group" aria-label={title}>
            {options.map((o, i) => (
              <button key={o.props.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{o.props.label}</button>
            ))}
          </div>
        </div>
        {options.map((o, i) => (
          <div key={o.props.label} className="bp-where__a" hidden={i !== at}>{o}</div>
        ))}
      </div>
    </div>
  );
}
export function CountryOption({ status, page, to, children }) {
  return (
    <>
      <div className="bp-where__t">
        <small>Your status</small>
        <b>{status}</b>
        <div>{children}</div>
      </div>
      <Link className="bp-go" to={to}>{page}<Icon name="arrow" /></Link>
    </>
  );
}
