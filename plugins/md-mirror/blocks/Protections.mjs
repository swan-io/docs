import { asBlocks, asInline, attr, blockquote, inlineCode, link, list, paragraph, strong, text } from "../mdast.mjs";
import { door, rows, section, unwrap } from "./shapes.mjs";

// "**Title**: content", as a row.
const titled = (node, k) => [strong([text(attr(node, "title"))]), text(": "), ...k.body(node)];
// "`swn.io` or `swan-io.com`", without the marks around the wrong characters.
const fakes = (node) =>
  attr(node, "fakes").replace(/[[\]]/g, "").split(", ").flatMap((fake, i) => [...(i ? [text(" or ")] : []), inlineCode(fake)]);

// DOC-1883: the blocks of Protections, of Data protection, of Financial
// protections, of Fraud obligations, of Common types of fraud, of Secure your
// integration, and of Report a vulnerability (src/components/Protections).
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
  FactCard: (node, k) => asBlocks([paragraph(titled(node, k))]),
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

  ProtectionAreas: unwrap,
  // "**Area**:", its facts, then its note.
  ProtectionArea: (node, k) =>
    asBlocks([paragraph([strong([text(attr(node, "title"))]), text(":")]), k.rows(node, ["AreaFact"]), ...k.flow(k.rest(node, ["AreaFact"]))]),
  AreaFact: (node, k) => asInline(k.body(node)),
  // "Missing letters: `swn.io` instead of `swan.io`".
  FakeAddresses: (node, k) =>
    asBlocks([list(k.find(node, ["FakeAddress"]).map((fake) => [...k.render(fake).inline, text(" instead of "), inlineCode(attr(node, "real"))]))]),
  FakeAddress: (node, k) => {
    const note = k.body(node);
    return asInline([text(attr(node, "title")), ...(note.length ? [text(", "), ...note] : []), text(": "), ...fakes(node)]);
  },
  Goals: unwrap,
  Goal: (node, k) => asBlocks([paragraph([strong([text(attr(node, "title"))]), text(`. ${attr(node, "line")}`)]), ...k.flow(node)]),
  ArticleLinks: rows(["ArticleLink"]),
  ArticleLink: (node, k) => asInline([link(attr(node, "to"), k.body(node))]),
  LanguageLinks: unwrap,
  StepCards: rows(["StepCard"], { ordered: true }),
  // A step of several paragraphs stays one item: a space between them.
  StepCard: (node, k) => attr(node, "title") ? asInline(titled(node, k)) : asInline(k.flow(node).flatMap((p, i) => [...(i ? [text(" ")] : []), ...p.children])),
  NeverAsk: (node, k) => (attr(node, "title") ? section : unwrap)(node, k),
  Channels: rows(["Channel"]),
  // "**Situation**: what to do". The text links to the channel already, so the button is left out.
  Channel: (node, k) => {
    const [situation, ...rest] = k.flow(node);
    return asInline([...situation.children, text(": "), ...rest.flatMap((p) => p.children)]);
  },
  EmailDraft: (node, k) => {
    const to = attr(node, "to");
    return asBlocks([paragraph([text("Email "), link(`mailto:${to}`, [text(to)]), text(" and include:")]), ...k.flow(node)]);
  },
  NotCopied: (node, k) => asInline(k.body(node)),
  Recoveries: rows(["Recovery"]),
  Recovery: (node, k) => asInline([...titled(node, k), text(` ${attr(node, "tag")}.`)]),
  WhatToSay: rows(["SayLine"]),
  SayLine: (node, k) => asInline(k.body(node)),

  FraudDoors: rows(["FraudDoor"]),
  FraudDoor: door,
  Tricks: rows(["Trick"]),
  Trick: (node, k) => asInline(titled(node, k)),
  SideBySide: unwrap,
  Signs: unwrap,
  Story: unwrap,
  WhatToDo: (node, k) => asBlocks([paragraph(k.body(node))]),
  Tips: section,
  // The channels and the technique as one list, then the note on the technique.
  ContactNames: (node, k) =>
    asBlocks([k.rows(node, ["ContactName", "Technique"]), ...k.find(node, ["Technique"]).map((t) => paragraph([text(attr(t, "note"))]))]),
  ContactName: (node, k) => asInline(titled(node, k)),
  Technique: (node, k) => asInline(titled(node, k)),
  AttackSteps: rows(["AttackStep"], { ordered: true }),
  AttackStep: (node, k) => asInline(k.body(node)),
  AccessFlow: unwrap,
  AccessSide: (node, k) => asBlocks([paragraph([text(attr(node, "title"))]), k.rows(node, ["AreaFact"])]),
  // The email as a quote, then what to do.
  FakeEmail: (node, k) =>
    asBlocks([blockquote(k.flow(k.rest(node, ["WhatToDo"]))), ...k.find(node, ["WhatToDo"]).flatMap((todo) => k.render(todo).blocks)]),
  RedFlag: (node, k) => asInline(k.body(node)),

  SectionDoors: rows(["SectionDoor"]),
  SectionDoor: (node, k) => asInline([link(attr(node, "to"), k.body(node))]),
  YouMust: (node, k) => asBlocks([paragraph([text("You must:")]), ...k.flow(node)]),
  DontAndMust: unwrap,
  Donts: (node, k) => asBlocks([paragraph([text(attr(node, "title"))]), ...k.flow(node)]),
  TokenCards: rows(["TokenCard"]),
  TokenCard: (node, k) => asInline([...titled(node, k), text(` ${attr(node, "tag")}.`)]),
  Topics: unwrap,
  Topic: section,
  // One paragraph: the methods, then the fallback.
  Methods: (node, k) => asBlocks([paragraph(k.find(node, ["Method"]).flatMap((m, i) => [...(i ? [text(" ")] : []), ...k.render(m).inline]))]),
  Method: (node, k) => asInline(k.body(node)),
  ActionTiles: (node, k) => asBlocks([...k.flow(k.rest(node, ["ActionTile"])), k.rows(node, ["ActionTile"])]),
  ActionTile: (node, k) => asInline(k.body(node)),
  // The text before the drawing names both sides already.
  KeptApart: (node, k) => asBlocks(k.find(node, ["NeverMix"]).flatMap((never) => k.render(never).blocks)),
  ApartSide: () => asBlocks([]),
  NeverMix: section,
  Deadlines: rows(["Deadline"]),
  // "**Critical**, remediate within 14 days: description".
  Deadline: (node, k) => asInline([strong([text(attr(node, "title"))]), text(`, remediate within ${attr(node, "time")}: `), ...k.body(node)]),
  ActNow: unwrap,
  ActNowCase: section,

  // Both lists under a bold title: side by side on the page, they weigh the same.
  WhenToReport: (node, k) => asBlocks(k.find(node, ["Tips", "Donts"]).flatMap((part) => section(part, k).blocks)),
  KeyToCopy: section,
};
