import { asBlocks, asInline, attr, link, title } from "../mdast.mjs";
import { door, rows, sections, unwrap } from "./shapes.mjs";

// DOC-1883: the blocks of Sandbox quickstart (src/components/Quickstart).
export default {
  StepParts: sections("StepPart"),
  // "**Part**", then its steps, numbered as in the page.
  StepPart: (node, k) => asBlocks([title(attr(node, "title")), k.rows(node, ["StepLink"], { ordered: true, start: Number(attr(node, "from")) })]),
  StepLink: (node, k) => asInline([link(attr(node, "to"), k.body(node))]),
  PhoneLogin: unwrap,
  SiteCards: rows(["SiteCard"]),
  SiteCard: door,
};
