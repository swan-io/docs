import { asInline, attr, link, strong, text } from "../mdast.mjs";
import { section, sections, titledRows } from "./shapes.mjs";

// DOC-1883: the blocks of Become a partner (src/components/BecomePartner).
const WHO = { you: "you", user: "your users", swan: "Swan" };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  // The triangle -> its parties, then its contracts, in the order of the page.
  PartnerModel: titledRows("ModelParty", "Contract"),
  ModelParty: (node, k) => asInline([strong([text(attr(node, "title"))]), text(": "), ...k.body(node), text(`. ${attr(node, "say")}`)]),
  Contract: (node, k) => {
    const [a, b] = attr(node, "between").split(" ");
    return asInline([strong([text(cap(`${WHO[a]} and ${WHO[b]}`))]), text(`: ${attr(node, "title")} (rate ${attr(node, "rate")}). `), ...k.body(node)]);
  },

  Rates: titledRows("Rate"),
  Rate: (node, k) => {
    const from = attr(node, "from");
    return asInline([
      strong([text(`Rate ${attr(node, "n")}`)]),
      text(`: ${WHO[from]} pay${from === "swan" ? "s" : ""} ${WHO[attr(node, "to")]}. ${attr(node, "what")}, based on `),
      ...k.body(node),
      text("."),
    ]);
  },

  Commitments: sections("Commitment"),
  Commitment: section,
  Operations: sections("Operation"),
  Operation: section,

  CountryStep: titledRows("CountryOption"),
  CountryOption: (node, k) =>
    asInline([strong([text(attr(node, "label"))]), text(`: ${attr(node, "status")}. `), ...k.body(node), text(" "), link(attr(node, "to"), [text(attr(node, "page"))])]),
};
