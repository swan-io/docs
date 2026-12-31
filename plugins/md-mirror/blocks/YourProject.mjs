import { asBlocks, asInline, emphasis, inlineCode, paragraph, stringAttr, text } from "../mdast.mjs";
import { rows, sections } from "./shapes.mjs";

// DOC-1883: the blocks of Your project (src/components/YourProject).
export default {
  // One paragraph per side, then the sentence under them.
  ProjectUse: sections("ProjectSide", "AlsoUse"),
  ProjectSide: (node, k) => asBlocks([paragraph(k.body(node))]),
  TextMessages: rows(["TextMessage"]),
  // "Event: message (permission required: `canViewAccount`)".
  TextMessage: (node, k) => {
    const [event, message] = k.flow(node);
    const permission = stringAttr(node, "permission");
    return asInline([
      ...event.children, text(": "), ...message.children,
      text(" (permission required: "), permission ? inlineCode(permission) : emphasis([text("None")]), text(")"),
    ]);
  },
};
