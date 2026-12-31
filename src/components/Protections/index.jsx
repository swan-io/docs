import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/HowSwanWorks/icons";

// DOC-1883: the blocks of /get-started/become-a-partner/protections. The words stay in the
// page; these components only draw them:
//   <Protects>
//     <Protect kind="swan" title>list</Protect>
//     <Protect kind="both" title>end of the sentence</Protect>    where the two areas overlap
//     <Protect kind="you" title>list</Protect>
//   </Protects>
//   <Situations><Situation icon title to>what happens</Situation></Situations>
//   <LinkBox icon title action to>text</LinkBox>
// and the ones of its page Data protection (GDPR):
//   <FactCards><FactCard icon title>sentence</FactCard></FactCards>
//   <InEurope note><InEuropeFact icon title>end of the sentence</InEuropeFact></InEurope>
//   <AccessTeams title>list</AccessTeams>
//   <KeepFor time>a bold line, then a sentence</KeepFor>
// Every one has a renderer in plugins/md-mirror/mdToMarkdown.mjs. The styles
// are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- who protects what: two areas that overlap on what is shared ----------
export function Protects({ children }) {
  return (
    <div className="hw">
      <div className="pr-lap">
        <i className="pr-lap__a hw-party--swan" aria-hidden="true" />
        <i className="pr-lap__a pr-lap__a--you hw-party--you" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
export function Protect({ kind, title, children }) {
  return (
    <div className={`pr-lap__p pr-lap__p--${kind} hw-party--${kind}`}>
      <span className="hw-ic"><Icon name={kind} /></span>
      <b>{title}</b>
      {kind === "both" ? <small>{children}</small> : children}
    </div>
  );
}

// ---------- what happens, and the page to open ----------
export function Situations({ children }) {
  return (
    <div className="hw">
      <div className="pr-list">{children}</div>
    </div>
  );
}
export function Situation({ icon, title, to, children }) {
  return (
    <Link className="pr-row" to={to}>
      <span className="hw-ic hw-ic--s"><Icon name={icon} /></span>
      <span className="pr-row__t">
        <b>{children}</b>
        <small>{title}</small>
      </span>
      <Icon name="arrow" />
    </Link>
  );
}

// ---------- two facts, side by side ----------
export function FactCards({ children }) {
  return (
    <div className="hw">
      <div className="ls-two">{children}</div>
    </div>
  );
}
export function FactCard({ icon, title, children }) {
  return (
    <div className="hw-party hw-party--swan">
      <span className="hw-ic"><Icon name={icon} /></span>
      <b>{title}</b>
      <div className="hw-party__d">{children}</div>
    </div>
  );
}

// ---------- what stays in Europe, and who can access it ----------
export function InEurope({ note, children }) {
  return (
    <div className="hw">
      <div className="dp-eu">
        {children}
        <div className="dp-eu__n"><Icon name="globe" />{note}</div>
      </div>
    </div>
  );
}
export function InEuropeFact({ icon, title, children }) {
  return (
    <div className="dp-eu__f">
      <span className="hw-ic"><Icon name={icon} /></span>
      <b>{title}</b>
      <small>{children}</small>
    </div>
  );
}
export function AccessTeams({ title, children }) {
  return (
    <div className="hw">
      <div className="dp-who">
        <b><Icon name="eye" />{title}</b>
        {children}
      </div>
    </div>
  );
}

// ---------- how long data is kept ----------
export function KeepFor({ time, children }) {
  return (
    <div className="hw">
      <div className="dp-keep">
        <span className="dp-keep__t">{time}</span>
        <div>{children}</div>
      </div>
    </div>
  );
}

// ---------- one box, one button ----------
export function LinkBox({ icon, title, action, to, children }) {
  return (
    <div className="hw">
      <div className="pr-box">
        <span className="hw-ic"><Icon name={icon} /></span>
        <div className="pr-box__t">
          <b>{title}</b>
          <div>{children}</div>
        </div>
        <Link className="bp-go" to={to}>{action}<Icon name="arrow" /></Link>
      </div>
    </div>
  );
}
