import React, { Children, createContext, isValidElement, useContext, useEffect, useRef, useState } from "react";
import Icon from "@site/src/components/HowSwanWorks/icons";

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
//   <Moments><Moment kind title>line</Moment></Moments>, <HelpLine title icon>line</HelpLine>
//   <FillIn>sentence with <Blank label="field">placeholder</Blank></FillIn>
// kind is "you", "swan", or "orias". Every block has a renderer in
// plugins/md-mirror/mdToMarkdown.mjs; the styles are in src/css/ia-how.css.

const WHO = { you: "You", swan: "Swan", orias: "Orias" };
const FACE = { you: "you", swan: "swan", orias: "stamp" };
const Face = ({ name, small }) => <span className={small ? "hw-ic hw-ic--s" : "hw-ic"}><Icon name={name} /></span>;
const elements = (children, type) => Children.toArray(children).filter((c) => isValidElement(c) && (!type || c.type === type));

// ---------- the introduction ----------
export function OriasCard({ children }) {
  return (
    <div className="hw">
      <div className="os-id">
        <dl>{elements(children, OriasFact)}</dl>
        <div className="os-can">{elements(children, SwanHelp)}</div>
      </div>
    </div>
  );
}
export function OriasFact({ label, note, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}{note && <small>{note}</small>}</dd>
    </div>
  );
}
export function SwanHelp({ kind, title, children }) {
  return <div className={`os-can__${kind}`}><b>{title}</b>{children}</div>;
}

export function Waits({ children }) {
  return <div className="hw"><div className="os-time">{children}</div></div>;
}
export function Wait({ kind, title, children }) {
  return (
    <div className={`hw-party--${kind}`}>
      <Face name={FACE[kind]} small />
      <span><b>{title}</b><small>{children}</small></span>
    </div>
  );
}

// ---------- the path ----------
const LANES = ["you", "swan", "orias"];
export function Lanes({ children }) {
  const steps = elements(children, LaneStep);
  return (
    <div className="hw">
      <nav className="os-lanes" aria-label="Who does what, in order">
        {LANES.map((k, i) => <div key={k} aria-hidden="true" className={`os-lane hw-party--${k}`} style={{ gridRow: i + 1 }}><b>{WHO[k]}</b></div>)}
        {steps.map((s, i) => React.cloneElement(s, { key: i, n: i + 1 }))}
      </nav>
    </div>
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
export function ProofDocs({ children }) {
  return <div className="hw"><div className="os-docs">{children}</div></div>;
}
export function ProofDoc({ icon, from, title, fr, children }) {
  return (
    <div className={`os-doc hw-party--${from}`}>
      <Face name={icon} />
      <div><b>{title}</b>{fr && <small lang="fr">{fr}</small>}{children}</div>
      <span className="os-from">From {from === "you" ? "you" : WHO[from]}</span>
    </div>
  );
}
export function ProofRoutes({ children }) {
  return <div className="hw"><div className="os-routes">{children}</div></div>;
}
export function ProofRoute({ icon, title, fr, proof, children }) {
  return (
    <div>
      <Face name={icon} small />
      <b>{title}</b>
      <small lang="fr">{fr}</small>
      {children}
      <p className="os-proof">Proof: {proof}</p>
    </div>
  );
}

// ---------- the steps, beside their picture ----------
export function StepSide({ children }) {
  return <div className="hw"><div className="os-side">{children}</div></div>;
}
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
export function Moments({ children }) {
  return <div className="hw"><div className="os-tl">{children}</div></div>;
}
export function Moment({ kind, title, children }) {
  return (
    <div className={`hw-party--${kind}`}>
      <Face name={FACE[kind]} small />
      <div><b>{title}</b><div className="os-tl__d">{children}</div></div>
    </div>
  );
}
export function HelpLine({ title, icon = "call", children }) {
  return (
    <div className="hw">
      <div className="os-call"><Face name={icon} /><div><b>{title}</b><div>{children}</div></div></div>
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
    <div className="hw">
      <div className="os-legal">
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
      </div>
    </div>
  );
}
export function Blank({ label, children }) {
  const value = (useContext(Typed)[label] ?? "").trim();
  return <mark className={value ? "is-set" : undefined}>{value || children}</mark>;
}
