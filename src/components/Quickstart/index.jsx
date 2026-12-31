import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { Block, IconTile, Thumb, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/sandbox/quickstart. The words stay in the
// page; these components only draw them:
//   <StepParts>                                                   every step of the page, a link to each
//     <StepPart icon title from="3"><StepLink to="#step">title of the step</StepLink></StepPart>
//   </StepParts>
//   <PhoneLogin>paragraphs</PhoneLogin>                           beside a phone that opens the Dashboard
//   <SiteCards><SiteCard icon title to>what it is for</SiteCard></SiteCards>
// The page also draws <LinkBox> (src/components/blocks), <Moments>, <StepSide>, and <Shot>
// (src/components/OriasRegistration), <NoteCards> and <ReadingNotes>
// (src/components/RestrictedBusinesses), and <StepCards> (src/components/Protections).
// The blocks of this file have their renderers in plugins/md-mirror/blocks/Quickstart.mjs.
// The styles are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- the steps of the page, in parts ----------
// `from`: the number of the first step of the part.
export const StepParts = group("qs-parts");
export function StepPart({ icon, title, from, children }) {
  return (
    <div>
      <b><IconTile name={icon} size="s" />{title}</b>
      <ol start={from}>{elements(children, StepLink).map((step, i) => React.cloneElement(step, { key: i, n: Number(from) + i }))}</ol>
    </div>
  );
}
export const StepLink = ({ n, to, children }) => <li><Link to={to}><span className="qs-n" aria-hidden="true">{n}</span><span>{children}</span></Link></li>;

// ---------- the phone that opens the Dashboard ----------
export function PhoneLogin({ children }) {
  return (
    <Block grid="qs-log">
      <span className="qs-log__d" aria-hidden="true">
        <span className="qs-ph"><Icon name="lock" /><i /></span>
        <Icon name="arrow" />
        <Thumb kind="dashboard" />
      </span>
      <div>{children}</div>
    </Block>
  );
}

// ---------- other sites, side by side ----------
export { TwoUp as SiteCards } from "@site/src/components/blocks/parts";
export const SiteCard = ({ icon, title, to, children }) => <div className="qs-site"><IconTile name={icon} /><div><Link to={to}>{title}</Link>{children}</div></div>;
