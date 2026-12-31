import React, { Children, createContext, isValidElement, useContext, useEffect, useRef, useState } from "react";
import Icon from "@site/src/components/blocks/icons";
import { Block, Fact, IconTile, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/become-a-partner/orias-registration.
// The words stay in the page; these components only draw them:
//   <OriasCard>
//     <OriasFact label note>line</OriasFact>                    the card of the introduction
//     <SwanHelp kind="does | cannot" title>list</SwanHelp>
//   </OriasCard>
//   <Waits><Wait kind title>line</Wait></Waits>                 who takes how long
//   <Lanes><LaneStep kind to>line</LaneStep></Lanes>            the path, one lane per party
//   <ProofDocs><ProofDoc icon from title fr>text</ProofDoc></ProofDocs>
//   <ProofRoutes><ProofRoute icon title fr proof>list</ProofRoute></ProofRoutes>
//   <StepSide><StepText>steps</StepText> a Shot, or Tabs of Shots</StepSide>
//   <Shot>![alt](image)</Shot>                                  a picture that opens larger
//   <Answers from="2"><Answer choose="French text">meaning</Answer></Answers>
//   <Moments><Moment kind title>line</Moment></Moments>
//   <FillIn>sentence with <Blank label="field">placeholder</Blank></FillIn>
// kind is "you", "swan", or "orias". The page also draws <HelpLine>, a block of
// src/components/blocks. Every block has a renderer in
// plugins/md-mirror/blocks/OriasRegistration.mjs; the styles are in
// src/css/ia-how.css.

const WHO = { you: "You", swan: "Swan", orias: "Orias" };
const FACE = { you: "you", swan: "swan", orias: "stamp" };

// ---------- the introduction ----------
// A fact of the card is the shared line of a <dl>. OriasCard finds its facts by
// that function: keep the two names on the same one.
export { Fact as OriasFact };
export function OriasCard({ children }) {
  return (
    <Block grid="os-id">
      <dl>{elements(children, Fact)}</dl>
      <div className="os-can">{elements(children, SwanHelp)}</div>
    </Block>
  );
}
export function SwanHelp({ kind, title, children }) {
  return <div className={`os-can__${kind}`}><b>{title}</b>{children}</div>;
}

export const Waits = group("os-time");
export function Wait({ kind, title, children }) {
  return (
    <div className={`hw-party--${kind}`}>
      <IconTile name={FACE[kind]} size="s" />
      <span><b>{title}</b><small>{children}</small></span>
    </div>
  );
}

// ---------- the path ----------
const LANES = ["you", "swan", "orias"];
export function Lanes({ children }) {
  const steps = elements(children, LaneStep);
  return (
    <Block>
      <nav className="os-lanes" aria-label="Who does what, in order">
        {LANES.map((k, i) => <div key={k} aria-hidden="true" className={`os-lane hw-party--${k}`} style={{ gridRow: i + 1 }}><b>{WHO[k]}</b></div>)}
        {steps.map((s, i) => React.cloneElement(s, { key: i, n: i + 1 }))}
      </nav>
    </Block>
  );
}
export function LaneStep({ kind, to, n, children }) {
  return (
    <a className={`os-cell hw-party--${kind}`} href={to} style={{ gridRow: LANES.indexOf(kind) + 1, gridColumn: n + 1 }}>
      <i>{n}</i>
      <span>{children}</span>
      <em>{WHO[kind]}</em>
    </a>
  );
}

// ---------- the documents ----------
export const ProofDocs = group("os-docs");
export function ProofDoc({ icon, from, title, fr, children }) {
  return (
    <div className={`os-doc hw-party--${from}`}>
      <IconTile name={icon} />
      <div><b>{title}</b>{fr && <small lang="fr">{fr}</small>}{children}</div>
      <span className="os-from">From {from === "you" ? "you" : WHO[from]}</span>
    </div>
  );
}
export const ProofRoutes = group("os-routes");
export function ProofRoute({ icon, title, fr, proof, children }) {
  return (
    <div>
      <IconTile name={icon} size="s" />
      <b>{title}</b>
      <small lang="fr">{fr}</small>
      {children}
      <p className="os-proof">Proof: {proof}</p>
    </div>
  );
}

// ---------- the steps, beside their picture ----------
export const StepSide = group("os-side");
export function StepText({ children }) {
  return <div className="os-text">{children}</div>;
}
// A click on any picture of the docs opens it larger (src/clientModules/docsFeel.js,
// part 20): the button shows it can, and gives it to the keyboard.
export function Shot({ children }) {
  const box = useRef(null);
  return (
    <div className="os-shot" ref={box}>
      {children}
      <button type="button" aria-label="Enlarge the picture" onClick={() => box.current.querySelector("img")?.click()}><Icon name="expand" /></button>
    </div>
  );
}

// ---------- the answers of a form ----------
export function Answers({ from, children }) {
  return <div className="os-ans">{elements(children, Answer).map((a, i) => React.cloneElement(a, { key: i, n: Number(from) + i }))}</div>;
}
export function Answer({ n, choose, children }) {
  return (
    <div>
      <span className="os-n">{n}</span>
      <div><small>Choose</small> <b lang="fr">{choose}</b><div className="os-ans__m">{children}</div></div>
    </div>
  );
}

// ---------- the wait ----------
export const Moments = group("os-tl");
export function Moment({ kind, title, children }) {
  return (
    <div className={`hw-party--${kind}`}>
      <IconTile name={FACE[kind]} size="s" />
      <div><b>{title}</b><div className="os-tl__d">{children}</div></div>
    </div>
  );
}

// ---------- the sentence to fill in ----------
// Nothing typed here leaves the page: it's neither sent nor stored.
const Typed = createContext({});
function blanks(children) {
  return Children.toArray(children).flatMap((c) => (!isValidElement(c) ? [] : c.type === Blank ? [c.props] : blanks(c.props.children)));
}
export function FillIn({ children }) {
  const text = useRef(null);
  const [typed, setTyped] = useState({});
  const [said, setSaid] = useState("Copy");
  useEffect(() => {
    if (said === "Copy") return undefined;
    const t = setTimeout(() => setSaid("Copy"), 1800);
    return () => clearTimeout(t);
  }, [said]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text.current.textContent.trim());
      setSaid("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(text.current);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      setSaid("Selected");
    }
  };
  return (
    <Block grid="os-legal">
      <div className="os-in">
        {blanks(children).map(({ label, children: hint }) => (
          <label key={label}>{label}<input type="text" autoComplete="off" placeholder={String(hint)} value={typed[label] ?? ""} onChange={(e) => setTyped({ ...typed, [label]: e.target.value })} /></label>
        ))}
      </div>
      <Typed.Provider value={typed}><div className="os-legal__t" lang="fr" ref={text}>{children}</div></Typed.Provider>
      <div className="os-legal__f">
        <small>What you type stays in your browser.</small>
        <button type="button" onClick={copy}><Icon name={said === "Copied" ? "check" : "copy"} /><span aria-live="polite">{said}</span></button>
      </div>
    </Block>
  );
}
export function Blank({ label, children }) {
  const value = (useContext(Typed)[label] ?? "").trim();
  return <mark className={value ? "is-set" : undefined}>{value || children}</mark>;
}
