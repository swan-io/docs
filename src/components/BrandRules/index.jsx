import React, { useState } from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { Block, IconTile, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/become-a-partner/brand-communication.
// The words stay in the page; these components only draw them:
//   <RuleSets><RuleSet kind title to>list</RuleSet></RuleSets>        every rule at a glance
//   <Mentions><Mention kind where rule>line</Mention></Mentions>      where to mention Swan
//   <TellUsers><Tell icon title wide>text</Tell></TellUsers>          what to tell your users
//   <Limits><Limit icon>text, and <Allowed>line</Allowed></Limit></Limits>
//   <Wordings><Wording kind="avoid | use" title>list</Wording></Wordings>
//   <Abilities><Ability icon title sure>line</Ability></Abilities>    "sure" follows "Make sure to"
//   <OfferExample><OfferNote shows="words of the example">note</OfferNote></OfferExample>
// kind is "must", "cant", or "can". The example takes five notes, in the order
// of its numbers: title, details, data consent, button, footer. The page also
// draws <HelpLine>, a block of src/components/blocks. Every block has a
// renderer in plugins/md-mirror/blocks/BrandRules.mjs; the styles are in
// src/css/ia-how.css.

const FACE = { must: "talk", cant: "cross", can: "check" };

// ---------- every rule at a glance ----------
export const RuleSets = group("br-sets");
export function RuleSet({ kind, title, to, children }) {
  return (
    <Link className={`br-set br--${kind}`} to={to}>
      <span className="br-set__h"><IconTile name={FACE[kind]} size="s" /><b>{title}</b></span>
      {children}
    </Link>
  );
}

// ---------- mentioning Swan ----------
export const Mentions = group("br-men");
export function Mention({ kind, where, rule, children }) {
  return (
    <div className={`br--${kind}`}>
      <b>{where}</b>
      <span className="br-tag">{rule}</span>
      <div className="br-men__d">{children}</div>
    </div>
  );
}

// ---------- what to tell your users ----------
export const TellUsers = group("br-tell br--must");
export function Tell({ icon, title, wide, children }) {
  return (
    <div className={wide ? "is-wide" : undefined}>
      <IconTile name={icon} />
      <div><b>{title}</b><div className="br-tell__d">{children}</div></div>
    </div>
  );
}

// ---------- what you can't do, and the words ----------
export const Limits = group("br-limits br--cant");
export function Limit({ icon, children }) {
  return <div className="br-limit"><IconTile name={icon} /><div>{children}</div></div>;
}
export function Allowed({ children }) {
  return <div className="br-allowed"><Icon name="check" /><span>{children}</span></div>;
}
export const Wordings = group("br-words");
export function Wording({ kind, title, children }) {
  return (
    <div className={kind === "avoid" ? "is-avoid br--cant" : "is-use br--can"}>
      <small>{kind === "avoid" && <em>Avoid. </em>}{title}</small>
      {children}
    </div>
  );
}

// ---------- what you can do ----------
export const Abilities = group("br-list br--can");
export function Ability({ icon, title, sure, children }) {
  return (
    <div>
      <IconTile name={icon} size="s" />
      <div>
        <b>{title}</b>
        <div className="br-list__d">{children}</div>
        {sure && <div className="br-sure"><b>Make sure to</b> {sure}</div>}
      </div>
    </div>
  );
}

// ---------- the example offer ----------
// A number of the example and its note light up together, under the pointer or
// the keyboard. The example is a picture of a partner's own page: it stays
// white in the dark theme, and nothing in it works but its numbers.
const Logo = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 20v-5L9 9l5 5 2.500-2 5 4.500V20zM9 9V3h4.500l-1.300 1.600 1.300 1.600H9" />
  </svg>
);
export function OfferExample({ children }) {
  const notes = elements(children, OfferNote);
  const [on, setOn] = useState(0);
  const lit = (n) => (on === n ? " is-on" : "");
  const at = (n) => ({ onPointerEnter: () => setOn(n), onPointerLeave: () => setOn(0) });
  const pin = (n) => <button type="button" className="br-pin" aria-label={`Note ${n}`} aria-describedby={`offer-note-${n}`} onFocus={() => setOn(n)} onBlur={() => setOn(0)} onClick={() => setOn(n)}>{n}</button>;
  const shows = (n) => notes[n - 1]?.props.shows;
  return (
    <Block grid="br-ex">
      <div className="br-mock">
        <div className="br-mock__t"><span className="br-logo"><Logo />MyBrand</span></div>
        <div className="br-mock__m">
          <div className={`br-hot br-mock__h${lit(1)}`} {...at(1)}>{pin(1)}<span>{shows(1)}</span></div>
          <div className="br-plan">
            <span className="br-app"><Logo /></span>
            <span>Open an account with MyBrand and quickly gain access to your own IBAN and MyBrand Mastercard.</span>
            <span className="br-price"><i>Popular</i><strong>€9.90</strong>monthly</span>
            <div className={`br-hot br-more${lit(2)}`} {...at(2)}>{pin(2)}<span>{shows(2)}</span></div>
          </div>
          <div className={`br-hot br-agree${lit(3)}`} {...at(3)}>{pin(3)}<i><Icon name="check" /></i><span>{shows(3)}</span></div>
          <div className={`br-hot br-buy${lit(4)}`} {...at(4)}>{pin(4)}<span>{shows(4)}</span></div>
        </div>
        <div className={`br-hot br-foot${lit(5)}`} {...at(5)}>{pin(5)}<span>{shows(5)}</span></div>
      </div>
      <ol className="br-notes">
        {notes.map((note, i) => (
          <li key={i} id={`offer-note-${i + 1}`} className={on === i + 1 ? "is-on" : undefined} {...at(i + 1)}>
            <span className="br-pin" aria-hidden="true">{i + 1}</span>
            <span>{note.props.children}</span>
          </li>
        ))}
      </ol>
    </Block>
  );
}
export function OfferNote({ children }) {
  return children;
}
