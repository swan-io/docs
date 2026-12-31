import React, { useRef } from "react";
import { Block, CopyButton, IconTile, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/partner-operations/respond-fraud-report. The words
// stay in the page; these components only draw them:
//   <ActionRows><ActionRow icon>sentence</ActionRow></ActionRows>       numbered, one line each
//   <CallerRules><SayLine kind="do | never">sentence</SayLine></CallerRules>
//   <MessageDraft foot="line beside the button">
//     a message in Markdown, with <Blank>[First name]</Blank> for the words to replace
//   </MessageDraft>
// Write each paragraph of the message on one line: the copy keeps the line breaks of <br />,
// the blank lines, and the "- " of a list. The page also draws <LinkBox> (src/components/blocks),
// <Topics>, <Tricks>, and <SayLine> (src/components/Protections), <ReadingNotes>
// (src/components/RestrictedBusinesses), and <Blank> (src/components/OriasRegistration).
// The renderers are in plugins/md-mirror/blocks/FraudReport.mjs, the styles in src/css/ia-how.css.

// ---------- what to do, in order ----------
export const ActionRows = ({ children }) => (
  <Block><ol className="rb-read rf-steps">{elements(children, ActionRow).map((row, i) => React.cloneElement(row, { key: i, n: i + 1 }))}</ol></Block>
);
export const ActionRow = ({ n, icon, children }) => (
  <li className="rb-note"><IconTile name={icon} /><div><p>{children}</p></div><i aria-hidden="true">{n}</i></li>
);

// ---------- what never to do, and what to do, one line each ----------
export const CallerRules = group("fo-say rf-say");

// ---------- a message to copy ----------
const lines = (el) => {
  const copy = el.cloneNode(true);
  copy.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  return copy.textContent.trim().replace(/\s*\n\s*/g, "\n");
};
const isList = (el) => el.tagName === "UL";
const plain = (body) =>
  [...body.children].map((el, i) => `${i ? (isList(el) ? "\n" : "\n\n") : ""}${isList(el) ? [...el.children].map((li) => `- ${lines(li)}`).join("\n") : lines(el)}`).join("");
export function MessageDraft({ foot, children }) {
  const body = useRef(null);
  return (
    <Block grid="os-legal rf-msg">
      <div className="os-legal__t" ref={body}>{children}</div>
      <div className="os-legal__f">
        <small>{foot}</small>
        <CopyButton target={body} read={() => plain(body.current)} />
      </div>
    </Block>
  );
}
