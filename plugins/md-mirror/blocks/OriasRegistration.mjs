import { asBlocks, asInline, attr, blockquote, link, paragraph, stringAttr, strong, text } from "../mdast.mjs";
import { fact, rows, section, sections, unwrap } from "./shapes.mjs";

// DOC-1883: the blocks of Orias registration (src/components/OriasRegistration).
const WHO = { you: "You", swan: "Swan", orias: "Orias" };

// A document or a route -> "**Title** (French name), from whom", its content,
// then its proof.
const proof = (node, k) => {
  const fr = stringAttr(node, "fr");
  const from = stringAttr(node, "from");
  return asBlocks([
    paragraph([strong([text(attr(node, "title"))]), text(`${fr ? ` (${fr})` : ""}${from ? `, from ${from === "swan" ? "Swan" : "you"}` : ""}`)]),
    ...k.flow(node),
    ...(stringAttr(node, "proof") ? [paragraph([text(`Proof: ${stringAttr(node, "proof")}`)])] : []),
  ]);
};

export default {
  // The card -> its facts as a list, then what Swan does and cannot do.
  OriasCard: (node, k) => asBlocks([k.rows(node, ["OriasFact"]), ...sections("SwanHelp")(node, k).blocks]),
  OriasFact: fact,
  SwanHelp: section,
  Waits: rows(["Wait"]),
  Wait: (node, k) => asInline([strong([text(attr(node, "title"))]), text(": "), ...k.body(node)]),
  // The path -> numbered steps, each led by who does it.
  Lanes: rows(["LaneStep"], { ordered: true, start: 1 }),
  LaneStep: (node, k) => asInline([strong([text(WHO[attr(node, "kind")])]), text(": "), link(attr(node, "to"), k.body(node))]),
  ProofDocs: unwrap,
  ProofDoc: proof,
  ProofRoutes: unwrap,
  ProofRoute: proof,
  StepSide: unwrap,
  StepText: unwrap,
  Shot: unwrap,
  // The answers of a form, numbered from the step they follow.
  Answers: (node, k) => asBlocks([k.rows(node, ["Answer"], { ordered: true, start: Number(stringAttr(node, "from") ?? 1) })]),
  Answer: (node, k) => asInline([text("Choose "), strong([text(attr(node, "choose"))]), text(": "), ...k.body(node)]),
  Moments: rows(["Moment"], { ordered: true, start: 1 }),
  Moment: (node, k) => asInline([strong([text(attr(node, "title"))]), text(". "), ...k.body(node)]),
  FillIn: (node, k) => asBlocks([blockquote(k.flow(node))]),
  Blank: (node, k) => asInline(k.body(node)),
};
