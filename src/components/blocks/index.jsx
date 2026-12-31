import React from "react";
import Link from "@docusaurus/Link";
import { Block, GoLink, IconTile } from "./parts";

// The blocks that more than one page draws. The words stay in the page; these
// components only draw them:
//   <QuestionCards pairs><QuestionCard icon title to>question</QuestionCard></QuestionCards>
//   <HelpLine title icon>line</HelpLine>
//   <LinkBox icon title action to urgent>text</LinkBox>
//   <TopicLines />   a line before every `##` heading that follows it
// Every export of this file is a block a page can write: src/theme/MDXComponents.js
// registers them all, and each has a renderer in plugins/md-mirror/blocks/.
// A part that only builds blocks goes in ./parts.jsx.

// ---------- questions, each a door to its page ----------
// `pairs`: two columns, for pages that go two by two (Protections).
export function QuestionCards({ pairs, children }) {
  return <Block grid={`bp-six${pairs ? " bp-six--pairs" : ""}`}>{children}</Block>;
}
export function QuestionCard({ icon, title, to, children }) {
  return (
    <Link className="bp-q" to={to}>
      <IconTile name={icon} />
      <b>{children}</b>
      <small>{title}</small>
    </Link>
  );
}

// ---------- one line of help, beside an icon ----------
export function HelpLine({ title, icon = "call", children }) {
  return (
    <Block grid="os-call">
      <IconTile name={icon} />
      <div><b>{title}</b><div>{children}</div></div>
    </Block>
  );
}

// ---------- one box, one button ----------
// `urgent`: in red, for what can't wait.
export function LinkBox({ icon, title, action, to, urgent, children }) {
  return (
    <Block grid={`pr-box${urgent ? " pr-box--urgent" : ""}`}>
      <IconTile name={icon} />
      <div className="pr-box__t">
        <b>{title}</b>
        <div>{children}</div>
      </div>
      <GoLink to={to}>{action}</GoLink>
    </Block>
  );
}

// ---------- a line before each topic ----------
// For a page made of long topics that all follow the same plan. Written once,
// before the first topic; the line itself is in src/css/ia-shell.css.
export const TopicLines = () => <span className="ia-topics" aria-hidden="true" />;
