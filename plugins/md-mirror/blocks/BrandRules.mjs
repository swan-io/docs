import { asBlocks, asInline, attr, link, paragraph, stringAttr, strong, text } from "../mdast.mjs";
import { rows, unwrap } from "./shapes.mjs";

// DOC-1883: the blocks of Brand and communication rules (src/components/BrandRules).

// A titled part -> "**Title**" (a link when it has a page), then its content.
const part = (node, k) => {
  const name = text(attr(node, "title"));
  const to = stringAttr(node, "to");
  const avoid = stringAttr(node, "kind") === "avoid" ? [text(", words to avoid")] : [];
  return asBlocks([paragraph([strong([to ? link(to, [name]) : name, ...avoid])]), ...k.flow(node)]);
};

export default {
  RuleSets: unwrap,
  RuleSet: part,
  Mentions: rows(["Mention"]),
  Mention: (node, k) => asInline([strong([text(`${attr(node, "where")}: ${attr(node, "rule").toLowerCase()}`)]), text(". "), ...k.body(node)]),
  TellUsers: unwrap,
  Tell: part,
  Limits: unwrap,
  Limit: unwrap,
  Allowed: unwrap,
  Wordings: unwrap,
  Wording: part,
  Abilities: rows(["Ability"], { ordered: true }),
  Ability: (node, k) =>
    asInline([strong([text(attr(node, "title"))]), text(": "), ...k.body(node), ...(attr(node, "sure") ? [text(` Make sure to ${attr(node, "sure")}`)] : [])]),
  // The example is a drawing: the mirror says what it is, then lists its notes.
  OfferExample: (node, k) =>
    asBlocks([
      paragraph([text("What the example offer page of a partner, MyBrand, shows, and what each part means:")]),
      k.rows(node, ["OfferNote"], { ordered: true }),
    ]),
  OfferNote: (node, k) => asInline([text(`"${attr(node, "shows")}": `), ...k.body(node)]),
};
