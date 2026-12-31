import { asBlocks, asInline, attr, link, paragraph, strong, text } from "../mdast.mjs";
import { door, rows, unwrap } from "./shapes.mjs";

// DOC-1883: the blocks of Protections, of Data protection, and of Financial
// protections (src/components/Protections).
export default {
  Protects: unwrap,
  // An area -> "**Title**:", then its list; the overlap -> one sentence.
  Protect: (node, k) => {
    const name = strong([text(attr(node, "title"))]);
    if (attr(node, "kind") === "both") return asBlocks([paragraph([name, text(" "), ...k.body(node), text(".")])]);
    return asBlocks([paragraph([name, text(":")]), ...k.flow(node)]);
  },
  Situations: rows(["Situation"]),
  Situation: (node, k) => asInline([...k.body(node), text(": "), link(attr(node, "to"), [text(attr(node, "title"))])]),

  FactCards: unwrap,
  FactCard: (node, k) => asBlocks([paragraph([strong([text(attr(node, "title"))]), text(": "), ...k.body(node)])]),
  InEurope: (node, k) => asBlocks([k.rows(node, ["InEuropeFact"]), paragraph([text(attr(node, "note"))])]),
  InEuropeFact: (node, k) => asInline([text(`${attr(node, "title")} `), ...k.body(node)]),
  AccessTeams: (node, k) => asBlocks([paragraph([text(`${attr(node, "title")}:`)]), ...k.flow(node)]),
  // "**Time** first line", then the rest.
  KeepFor: (node, k) => {
    const [first, ...rest] = k.flow(node);
    return asBlocks([paragraph([strong([text(attr(node, "time"))]), text(" "), ...(first?.children ?? [])]), ...rest]);
  },

  Layers: rows(["Layer"], { ordered: true }),
  Layer: door,
  // The sentence before the cards names the banks already.
  SafeBanks: () => asBlocks([]),
  SafeBank: () => asBlocks([]),
  // "[Fund](to)", its sentence, then one line per case.
  GuaranteeFund: (node, k) =>
    asBlocks([paragraph([link(attr(node, "to"), [text(attr(node, "title"))])]), ...k.flow(k.rest(node, ["FundCase"])), k.rows(node, ["FundCase"])]),
  FundCase: (node, k) => asInline([text(`${attr(node, "when")} `), ...k.body(node), text(" "), strong([text(attr(node, "amount"))]), text(".")]),
};
