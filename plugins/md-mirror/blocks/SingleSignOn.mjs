import { asInline, attr, strong, text } from "../mdast.mjs";
import { rows, unwrap } from "./shapes.mjs";

// "**Title**: text"
const titled = (node, k) => asInline([strong([text(attr(node, "title"))]), text(": "), ...k.body(node)]);

// DOC-1883: the blocks of Single sign-on (src/components/SingleSignOn).
export default {
  NameChips: unwrap,
  StepLine: rows(["StepLink"], { ordered: true }),
  SessionViews: rows(["SessionView"]),
  SessionView: titled,
  Fixes: rows(["Fix"]),
  Fix: titled,
  // The links back to the steps, in brackets after what to check.
  BackTo: (node, k) => asInline([text("("), ...k.body(node), text(")")]),
};
