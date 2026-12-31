import { asBlocks, asInline, code } from "../mdast.mjs";
import { rows } from "./shapes.mjs";

// The words of a node, with a line break for a <br />.
const words = (node) => (node.type === "break" ? "\n" : node.value ?? (node.children ?? []).map(words).join(""));
const lines = (node) => words(node).trim().replace(/\s*\n\s*/g, "\n");

// DOC-1883: the blocks of Respond to a fraud report (src/components/FraudReport).
export default {
  ActionRows: rows(["ActionRow"], { ordered: true }),
  ActionRow: (node, k) => asInline(k.body(node)),
  CallerRules: rows(["SayLine"]),
  // The text that the button copies, as a block of text.
  MessageDraft: (node, k) =>
    asBlocks([
      code("text", k.flow(node).map((part, i) => {
        const list = part.type === "list";
        return `${i ? (list ? "\n" : "\n\n") : ""}${list ? part.children.map((item) => `- ${lines(item)}`).join("\n") : lines(part)}`;
      }).join("")),
    ]),
};
