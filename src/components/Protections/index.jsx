import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { Block, IconTile, PartyCard, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/become-a-partner/protections. The words stay in the
// page; these components only draw them:
//   <Protects>
//     <Protect kind="swan" title>list</Protect>
//     <Protect kind="both" title>end of the sentence</Protect>    where the two areas overlap
//     <Protect kind="you" title>list</Protect>
//   </Protects>
//   <Situations><Situation icon title to>what happens</Situation></Situations>
// and the ones of its page Data protection (GDPR):
//   <FactCards><FactCard icon title>sentence</FactCard></FactCards>
//   <InEurope note><InEuropeFact icon title>end of the sentence</InEuropeFact></InEurope>
//   <AccessTeams title>list</AccessTeams>
//   <KeepFor time>a bold line, then a sentence</KeepFor>
// Both pages also draw <LinkBox> and <QuestionCards>, blocks of src/components/blocks.
// Every one has a renderer in plugins/md-mirror/blocks/Protections.mjs. The
// styles are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- who protects what: two areas that overlap on what is shared ----------
export function Protects({ children }) {
  return (
    <Block grid="pr-lap">
      <i className="pr-lap__a hw-party--swan" aria-hidden="true" />
      <i className="pr-lap__a pr-lap__a--you hw-party--you" aria-hidden="true" />
      {children}
    </Block>
  );
}
export function Protect({ kind, title, children }) {
  return (
    <div className={`pr-lap__p pr-lap__p--${kind} hw-party--${kind}`}>
      <IconTile name={kind} />
      <b>{title}</b>
      {kind === "both" ? <small>{children}</small> : children}
    </div>
  );
}

// ---------- what happens, and the page to open ----------
export const Situations = group("pr-list");
export function Situation({ icon, title, to, children }) {
  return (
    <Link className="pr-row" to={to}>
      <IconTile name={icon} size="s" />
      <span className="pr-row__t">
        <b>{children}</b>
        <small>{title}</small>
      </span>
      <Icon name="arrow" />
    </Link>
  );
}

// ---------- two facts, side by side ----------
export { TwoUp as FactCards } from "@site/src/components/blocks/parts";
export function FactCard({ icon, title, children }) {
  return (
    <PartyCard kind="swan" icon={icon} title={title}>
      <div className="hw-party__d">{children}</div>
    </PartyCard>
  );
}

// ---------- what stays in Europe, and who can access it ----------
export function InEurope({ note, children }) {
  return (
    <Block grid="dp-eu">
      {children}
      <div className="dp-eu__n"><Icon name="globe" />{note}</div>
    </Block>
  );
}
export function InEuropeFact({ icon, title, children }) {
  return (
    <div className="dp-eu__f">
      <IconTile name={icon} />
      <b>{title}</b>
      <small>{children}</small>
    </div>
  );
}
export function AccessTeams({ title, children }) {
  return (
    <Block grid="dp-who">
      <b><Icon name="eye" />{title}</b>
      {children}
    </Block>
  );
}

// ---------- how long data is kept ----------
export function KeepFor({ time, children }) {
  return (
    <Block grid="dp-keep">
      <span className="dp-keep__t">{time}</span>
      <div>{children}</div>
    </Block>
  );
}
