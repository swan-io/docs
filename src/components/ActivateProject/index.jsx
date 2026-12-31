import React from "react";
import Icon from "@site/src/components/blocks/icons";
import { Block, IconTile, PartyCard, elements } from "@site/src/components/blocks/parts";
import { Shot, StepText } from "@site/src/components/OriasRegistration";

// DOC-1883: the blocks of /get-started/go-live/activate. The words stay in the
// page; these components only draw them:
//   <ProgressBox title>
//     <StepText>paragraph</StepText> <Shot>picture</Shot>         side by side (src/components/OriasRegistration)
//     a picture, full width
//   </ProgressBox>
//   <OnDashboard>On your Dashboard, go to...</OnDashboard>        where a step is; `missing` when it isn't there
//   <TaskTiles><TaskTile icon>task</TaskTile></TaskTiles>
//   <PartySides>
//     <PartySide kind="you | swan" title>text</PartySide>         twice, in the order they act
//     <PartyResult icon>what needs both</PartyResult>             optional
//   </PartySides>
// The page also draws <StepParts> (src/components/Quickstart), <Moments> and <StepSide>
// (src/components/OriasRegistration), <ReadingNotes> (src/components/RestrictedBusinesses),
// and <EmailDraft> (src/components/Protections).
// The blocks of this file have their renderers in plugins/md-mirror/blocks/ActivateProject.mjs.
// The styles are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- the progress: the list beside the text, the button under them ----------
export function ProgressBox({ title, children }) {
  const beside = [StepText, Shot];
  return (
    <Block grid="ac-prog">
      <b>{title}</b>
      <div className="os-side">{elements(children).filter((c) => beside.includes(c.type))}</div>
      {elements(children).filter((c) => !beside.includes(c.type))}
    </Block>
  );
}

// ---------- where a step is ----------
export const OnDashboard = ({ missing, children }) => (
  <Block grid={`ac-where${missing ? " is-off" : ""}`}><Icon name={missing ? "cross" : "grid"} /><div>{children}</div></Block>
);

// ---------- the tasks to try ----------
export const TaskTiles = ({ children }) => <Block><ul className="ac-tasks">{elements(children, TaskTile)}</ul></Block>;
export const TaskTile = ({ icon, children }) => <li><Icon name={icon} /><div>{children}</div></li>;

// ---------- what each party does, then what needs both ----------
export function PartySides({ children }) {
  return (
    <Block>
      <div className="ls-two">{elements(children, PartySide)}</div>
      {elements(children, PartyResult)}
    </Block>
  );
}
export const PartySide = ({ kind, title, children }) => <PartyCard kind={kind} className="ac-side" title={title}><div>{children}</div></PartyCard>;
export const PartyResult = ({ icon, children }) => <div className="ac-then"><IconTile name={icon} size="s" /><div>{children}</div></div>;
