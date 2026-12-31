import { asBlocks, attr, link, paragraph, strong, text } from "../mdast.mjs";
import { door, titledRows } from "./shapes.mjs";

// The blocks more than one page draws (src/components/blocks).
export default {
  QuestionCards: titledRows("QuestionCard"),
  QuestionCard: door,
  HelpLine: (node, k) => {
    const name = attr(node, "title");
    return asBlocks([paragraph([strong([text(name)]), text(/[?.!]$/.test(name) ? " " : ": "), ...k.body(node)])]);
  },
  LinkBox: (node, k) =>
    asBlocks([paragraph([strong([text(attr(node, "title"))]), text(": "), ...k.body(node), text(" "), link(attr(node, "to"), [text(attr(node, "action"))])])]),
  // Lines between topics: a drawing, with no words.
  TopicLines: () => asBlocks([]),
};
