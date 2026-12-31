import { asBlocks, asInline, paragraph } from "../mdast.mjs";
import { rows, section, sections } from "./shapes.mjs";

// DOC-1883: the blocks of Activate your project (src/components/ActivateProject).
export default {
  ProgressBox: section,
  OnDashboard: (node, k) => asBlocks([paragraph(k.body(node))]),
  TaskTiles: rows(["TaskTile"]),
  TaskTile: (node, k) => asInline(k.body(node)),
  // "**Swan**" and "**You**", each with its text, then what needs both.
  PartySides: sections("PartySide", "PartyResult"),
  PartySide: section,
  PartyResult: (node, k) => asBlocks([paragraph(k.body(node))]),
};
