import React from "react";
import Link from "@docusaurus/Link";
import { Block, IconTile, Thumb, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/sandbox/choose-integration. The words stay in the
// page; these components only draw them:
//   <Ways>                                                        three, on one line: the order means something
//     <Way kind="web | frontend | api" title to="#section">line</Way>
//     <AlsoUse icon>sentence</AlsoUse>
//   </Ways>
//   <Customization title>paragraphs</Customization>               beside a drawing of the interface
//   <Reasons><Reason icon>sentence</Reason></Reasons>
//   <TechStacks><TechStack>### heading, then <Tech title to>what it is</Tech></TechStack></TechStacks>
//   <MethodTable>a Markdown table, its methods as links</MethodTable>
// The page also draws <LinkBox> (src/components/blocks) and <Tricks> (src/components/Protections).
// Every one has a renderer in plugins/md-mirror/blocks/ChooseIntegration.mjs. The
// styles are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- the three ways: the one in the middle is the balance between the other two ----------
export function Ways({ children }) {
  return (
    <Block>
      <div className="ci-ways">{elements(children, Way)}</div>
      {elements(children, AlsoUse)}
    </Block>
  );
}
export function Way({ kind, title, to, children }) {
  return (
    <Link className="ci-way" to={to}>
      <Thumb kind={kind} />
      <span><b>{title}</b><small>{children}</small></span>
    </Link>
  );
}
export const AlsoUse = ({ icon = "grid", children }) => <div className="ci-dash"><IconTile name={icon} size="s" /><div>{children}</div></div>;

// ---------- what you can change: a logo, and one accent color ----------
// The drawing shows white and black text on the accent color. The color passes
// WCAG AA with both (4.5:1): few do, so check a new one before changing it.
export function Customization({ title, children }) {
  return (
    <Block grid="ci-cust">
      <span className="ci-app" aria-hidden="true"><span><s /><u /><u /><b>Aa</b><b>Aa</b></span></span>
      <div><b>{title}</b>{children}</div>
    </Block>
  );
}

// ---------- reasons to choose the open source project ----------
export const Reasons = group("hw-three ci-why");
export const Reason = ({ icon, children }) => <div className="hw-party"><IconTile name={icon} /><div>{children}</div></div>;

// ---------- the technologies, side by side ----------
// The headings stay in the page, so the table of contents and their anchors work.
export const TechStacks = group("ci-tech");
export function TechStack({ children }) {
  return <div>{elements(children).filter((c) => c.type !== Tech)}<ul>{elements(children, Tech)}</ul></div>;
}
export const Tech = ({ title, to, children }) => <li><Link to={to}>{title}</Link><span>{children}</span></li>;

// ---------- a priority, and the method to choose ----------
export const MethodTable = group("ci-recs");
