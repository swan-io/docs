import { asBlocks, asInline, paragraph } from "../mdast.mjs";
import { door, rows, section, unwrap } from "./shapes.mjs";

// DOC-1883: the blocks of Choose your integration (src/components/ChooseIntegration).
export default {
  // The three ways as a list, then the sentence under them.
  Ways: (node, k) => asBlocks([k.rows(node, ["Way"]), ...k.find(node, ["AlsoUse"]).flatMap((also) => k.render(also).blocks)]),
  Way: door,
  AlsoUse: (node, k) => asBlocks([paragraph(k.body(node))]),
  Customization: section,
  Reasons: rows(["Reason"]),
  Reason: (node, k) => asInline(k.body(node)),
  TechStacks: unwrap,
  // The heading, then the technologies as a list.
  TechStack: (node, k) => asBlocks([...k.flow(k.rest(node, ["Tech"])), k.rows(node, ["Tech"])]),
  Tech: door,
  MethodTable: unwrap,
};
