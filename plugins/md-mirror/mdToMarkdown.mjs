// Core MDX -> plain-markdown transform for the .md mirror (Layer 2).
//
// Pure, side-effect-free (except optional FS reads for partials, injectable for
// tests). The Docusaurus plugin in ./index.js is the thin I/O wrapper around this.
//
// Approach: parse each page with the same mdast/MDX tooling Docusaurus 3 uses
// (micromark-extension-mdxjs + mdast-util-mdx, plus gfm/directive/frontmatter),
// walk the AST, apply the v1 render table, then serialise back with
// mdast-util-to-markdown. No regex over MDX bodies — the one exception is a
// fence-aware normalisation of admonition opener lines (see normalizeAdmonitions).

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import { fromMarkdown } from "mdast-util-from-markdown";
import { toMarkdown } from "mdast-util-to-markdown";
import { toString as mdToString } from "mdast-util-to-string";
import { mdxjs } from "micromark-extension-mdxjs";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { gfm } from "micromark-extension-gfm";
import { gfmFromMarkdown, gfmToMarkdown } from "mdast-util-gfm";

// Boxes of the <DataModel /> diagram (src/components/DataModel).
const DATA_MODEL_NODES = JSON.parse(
  fs.readFileSync(new URL("../../src/components/DataModel/nodes.json", import.meta.url), "utf8")
);
// The steps of the walk over that diagram.
const DATA_MODEL_STORY = JSON.parse(
  fs.readFileSync(new URL("../../src/components/DataModel/story.json", import.meta.url), "utf8")
);
// The countries of <CoverageMap /> and <CoverageTable /> (src/components/CountryCoverage).
const COUNTRIES = JSON.parse(
  fs.readFileSync(new URL("../../src/components/CountryCoverage/countries.json", import.meta.url), "utf8")
);
import { directive } from "micromark-extension-directive";
import { directiveFromMarkdown } from "mdast-util-directive";
import { frontmatter } from "micromark-extension-frontmatter";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";

// ---------------------------------------------------------------------------
// Render-table constants
// ---------------------------------------------------------------------------

// Field-requirement / support badges -> plain text. Meanings mirror
// src/components/FieldRequirements/index.js so the prose matches the rendered
// badge titles. <Req /> alone is bold; the rest are plain.
const BADGE = {
  Opt: () => [text("(optional)")],
  Cnd: () => [text("Conditional")],
  NA: () => [text("Not applicable")],
  Yes: () => [text("Yes")],
  No: () => [text("No")],
  Supported: () => [text("Available")],
  Unsupported: () => [text("Not available")],
  Req: () => [strong([text("(required)")])],
};

// Docusaurus admonition name -> GFM alert type. success has no GFM equivalent;
// mapped to TIP (closest positive tone) per spec decision.
const ADMONITION = {
  note: "NOTE",
  tip: "TIP",
  info: "IMPORTANT",
  warning: "WARNING",
  caution: "CAUTION",
  danger: "CAUTION",
  success: "TIP",
};

// Net-new mockup components, not built yet. Emit a visible marker rather than
// leaking JSX, and never crash if one appears. Slot real rules in here later.
const MOCKUP_COMPONENTS = new Set([
  "AudienceMetaBox",
  "LearningPathColumns",
  "PathPickerCards",
  "ConceptsGrid",
  "RelatedProductsGrid",
  "TypedRelTag",
]);

// HTML container tags whose wrapper is dropped, children rendered through.
const UNWRAP_BLOCK = new Set(["div", "center", "section", "article", "figure"]);
// Exotic/structural HTML we don't convert: preserved as raw HTML, but children
// are still transformed (so inner badges/Terms resolve).
const RAW_HTML_FALLBACK = new Set([
  "details",
  "summary",
  "iframe",
  "sup",
  "sub",
  "kbd",
  "figcaption",
]);

// Literal regex (no RegExp built from data, CWE-185): the alternation must
// list exactly the ADMONITION keys above — the assertion catches drift.
const ADMONITION_OPENER =
  /^(\s*):::(note|tip|info|warning|caution|danger|success)[ \t]+(?!\[)(\S.*?)[ \t]*$/;
if (Object.keys(ADMONITION).join("|") !== "note|tip|info|warning|caution|danger|success") {
  throw new Error("ADMONITION keys out of sync with ADMONITION_OPENER");
}

// ---------------------------------------------------------------------------
// mdast node helpers
// ---------------------------------------------------------------------------

const text = (value) => ({ type: "text", value });
const strong = (children) => ({ type: "strong", children });
const emphasis = (children) => ({ type: "emphasis", children });
const inlineCode = (value) => ({ type: "inlineCode", value });
const paragraph = (children) => ({ type: "paragraph", children });
const heading = (depth, children) => ({ type: "heading", depth, children });
const blockquote = (children) => ({ type: "blockquote", children });
const html = (value) => ({ type: "html", value });
const code = (lang, value) => ({ type: "code", lang, value });
const link = (url, children) => ({ type: "link", url, children });
const image = (url, alt) => ({ type: "image", url, alt: alt || "" });
const brk = () => ({ type: "break" });

const BLOCK_TYPES = new Set([
  "paragraph",
  "heading",
  "list",
  "table",
  "code",
  "blockquote",
  "thematicBreak",
  "html",
  "mdxJsxFlowElement",
  "containerDirective",
  "leafDirective",
]);
const isBlock = (n) => BLOCK_TYPES.has(n.type);

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function parseMdx(content) {
  return fromMarkdown(content, {
    extensions: [mdxjs(), gfm(), directive(), frontmatter(["yaml"])],
    mdastExtensions: [
      mdxFromMarkdown(),
      gfmFromMarkdown(),
      directiveFromMarkdown(),
      frontmatterFromMarkdown(["yaml"]),
    ],
  });
}

// Line-level normalisation done before AST parsing. Both rewrites are needed
// because the standard mdast/MDX tooling chokes on Docusaurus-specific syntax
// that its own remark pipeline handles upstream. Fence-aware so neither touches
// content inside code blocks. This is the only place we touch raw MDX text;
// everything else is AST-based.
//
//   1. Heading-id anchors `## Foo {#bar}` — MDX reads `{#bar}` as a JS
//      expression and acorn rejects it. Drop the anchor (GFM regenerates one).
//   2. Admonition titles — micromark-extension-directive only recognises the
//      bracketed form `:::note[Title]`; the corpus authors `:::note Title`
//      (space), which otherwise leaks as literal text. Rewrite to brackets.
export function normalizeAdmonitions(content) {
  const lines = content.split("\n");
  const opener = ADMONITION_OPENER;
  const headingId = /[ \t]*\{#[A-Za-z0-9_-]+\}[ \t]*$/;
  let inFence = false;
  let marker = "";
  for (let i = 0; i < lines.length; i++) {
    const fence = /^\s*(`{3,}|~{3,})/.exec(lines[i]);
    if (fence) {
      if (!inFence) {
        inFence = true;
        marker = fence[1][0];
      } else if (lines[i].trim().startsWith(marker)) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;
    if (/^\s*#{1,6}\s/.test(lines[i])) lines[i] = lines[i].replace(headingId, "");
    const m = opener.exec(lines[i]);
    if (m) lines[i] = `${m[1]}:::${m[2]}[${m[3]}]`;
  }
  return lines.join("\n");
}

// import Alias from './_partial.mdx'  ->  { Alias: '/abs/_partial.mdx' }
// Read from the resolved estree, not by regex.
function buildImportMap(tree, dir) {
  const map = {};
  const visit = (node) => {
    if (node.type === "mdxjsEsm") {
      for (const decl of node.data?.estree?.body ?? []) {
        if (decl.type !== "ImportDeclaration") continue;
        const src = decl.source?.value;
        if (!src) continue;
        const resolved = src.startsWith(".") ? path.resolve(dir, src) : src;
        for (const spec of decl.specifiers ?? []) {
          if (spec.local?.name) map[spec.local.name] = resolved;
        }
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(tree);
  return map;
}

// ---------------------------------------------------------------------------
// Attribute + explorer helpers
// ---------------------------------------------------------------------------

// Raw expression source of an attribute, e.g. the `require(...)` in src={...}.
function exprAttr(node, name) {
  for (const a of node.attributes ?? []) {
    if (a.type === "mdxJsxAttribute" && a.name === name && a.value && typeof a.value === "object")
      return a.value.value;
  }
  return undefined;
}

// Only a literal string attribute value (not an expression, not a boolean).
function stringAttr(node, name) {
  for (const a of node.attributes ?? []) {
    if (a.type === "mdxJsxAttribute" && a.name === name && typeof a.value === "string")
      return a.value;
  }
  return undefined;
}

// An <a> is an API Explorer link if it points at explorer.swan.io with a
// ?query= param. Key off ?query= (catches inline prose examples), not the class.
function explorerDecoded(href) {
  if (!/explorer\.swan\.io/.test(href)) return null;
  const m = /[?&]query=([^&]*)/.exec(href);
  if (!m) return null;
  try {
    const b64 = decodeURIComponent(m[1]);
    const decoded = Buffer.from(b64, "base64").toString("utf8").trim();
    return decoded || null;
  } catch {
    return null;
  }
}

function reconstructTag(node, { close = false, selfClose = false } = {}) {
  if (close) return `</${node.name}>`;
  const attrs = (node.attributes ?? [])
    .map((a) => {
      if (a.type !== "mdxJsxAttribute" || a.name === "className") return null; // a class says nothing in Markdown
      if (a.value == null) return a.name;
      if (typeof a.value === "string") return `${a.name}="${a.value}"`;
      return `${a.name}={${a.value.value}}`;
    })
    .filter(Boolean)
    .join(" ");
  const head = attrs ? `<${node.name} ${attrs}` : `<${node.name}`;
  return selfClose ? `${head} />` : `${head}>`;
}

// ---------------------------------------------------------------------------
// Transform
// ---------------------------------------------------------------------------

// Returns { inline: node[], blocks: node[] }. Inline-natural components fill
// `inline`; block-natural ones fill `blocks`; the explorer link fills both
// (a link inline + a trailing graphql code block).
function renderElement(node, ctx) {
  const name = node.name;
  const empty = { inline: [], blocks: [] };

  // Field-requirement / support badges.
  if (BADGE[name]) return { inline: BADGE[name](), blocks: [] };

  // Legends -> plain-prose sentence (badge meanings spelled out).
  if (name === "FieldRequirementsLegend")
    return {
      inline: [],
      blocks: [
        paragraph([
          text(
            "Field requirements: (required) fields must be completed; conditional fields are required only in specific situations; (optional) fields aren't required and may have a default value; not applicable fields aren't used."
          ),
        ]),
      ],
    };
  if (name === "SupportStatusLegend")
    return {
      inline: [],
      blocks: [
        paragraph([
          text(
            'Support status: "Available" means the feature is available; "Not available" means it is not.'
          ),
        ]),
      ],
    };

  // <TableTip>inner</TableTip> -> "Tip: inner" (bold label). Inside a table
  // cell it stays inline behind a <br><br> separator (a block would break the
  // GFM row); elsewhere it becomes its own paragraph.
  if (name === "TableTip") {
    const r = transformInline(node.children, ctx);
    const labeled = [strong([text("Tip:")]), text(" "), ...r.nodes];
    if (ctx.inTableCell) return { inline: [html("<br><br>"), ...labeled], blocks: r.blocks };
    return { inline: [], blocks: [paragraph(labeled), ...r.blocks] };
  }

  // DOC-1884 lesson blocks (src/components/Lesson).
  // <InShort>list</InShort> -> "In short" label, then the content.
  if (name === "InShort")
    return {
      inline: [],
      blocks: [paragraph([strong([text("In short")])]), ...transformChildrenAuto(node.children, ctx)],
    };
  // <DoAvoid><Do>..</Do><Avoid>..</Avoid></DoAvoid> -> "Do" and "Avoid" labels over their lists.
  if (name === "DoAvoid") return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (name === "Do" || name === "Avoid")
    return {
      inline: [],
      blocks: [paragraph([strong([text(name)])]), ...transformChildrenAuto(node.children, ctx)],
    };
  // <TourStops><TourStop to title>why</TourStop></TourStops> -> a list of links,
  // each tagged with the page type read from the route's folder.
  if (name === "TourStops" || name === "ProductDoors") {
    const want = name === "TourStops" ? "TourStop" : "ProductDoor";
    const items = descendantsNamed(node, new Set([want]), new Set([name])).map((child) => ({
      type: "listItem",
      spread: false,
      children: [paragraph(renderElement(child, ctx).inline)],
    }));
    return { inline: [], blocks: items.length ? [{ type: "list", ordered: false, spread: false, children: items }] : [] };
  }
  if (name === "TourStop") {
    const to = stringAttr(node, "to") ?? "";
    const title = stringAttr(node, "title") ?? to;
    const type = /\/concepts(\/|$|#)/.test(to)
      ? "Concept"
      : /\/guides(\/|$|#)/.test(to)
        ? "Guide"
        : /\/reference(\/|$|#)/.test(to)
          ? "Resource"
          : null;
    const r = transformInline(node.children, ctx);
    const why = r.nodes.length ? [text(": "), ...r.nodes] : [];
    return {
      inline: [link(to, [text(title)]), ...(type ? [text(` (${type})`)] : []), ...why],
      blocks: [],
    };
  }
  // <ProductDoor to="/accounts">line</ProductDoor> -> the product link, its
  // line, then its three section hubs.
  if (name === "ProductDoor") {
    const to = (stringAttr(node, "to") ?? "").replace(/\/+$/, "");
    const product = stringAttr(node, "product") ?? to.replace(/^\//, "").replace(/^./, (c) => c.toUpperCase());
    const r = transformInline(node.children, ctx);
    return {
      inline: [
        link(to, [text(product)]),
        ...(r.nodes.length ? [text(": "), ...r.nodes] : []),
        text(" "),
        link(`${to}/concepts`, [text("Concepts")]),
        text(", "),
        link(`${to}/guides`, [text("Guides")]),
        text(", "),
        link(`${to}/reference`, [text("Resources")]),
        text("."),
      ],
      blocks: [],
    };
  }
  // <LearningPath>heading, path</LearningPath> (DOC-1884) -> its children as they are.
  // <Shortcuts>heading <Shortcut to title>line</Shortcut></Shortcuts> -> the heading, then the rows as a list of links.
  if (name === "LearningPath") return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (name === "Shortcuts") {
    // Rows on consecutive lines parse as one paragraph of inline elements, so a
    // child is kept only when it neither is a row nor holds one.
    const wanted = new Set(["Shortcut"]);
    const rows = descendantsNamed(node, wanted, new Set(["Shortcuts"]));
    const rest = (node.children ?? []).filter((c) => !rows.includes(c) && !descendantsNamed(c, wanted).length);
    const items = rows.map((child) => ({
      type: "listItem",
      spread: false,
      children: [paragraph(renderElement(child, ctx).inline)],
    }));
    return {
      inline: [],
      blocks: [
        ...transformChildrenAuto(rest, ctx),
        ...(items.length ? [{ type: "list", ordered: false, spread: false, children: items }] : []),
      ],
    };
  }
  if (name === "Shortcut") {
    const to = stringAttr(node, "to") ?? "";
    const title = stringAttr(node, "title") ?? to;
    const r = transformInline(node.children, ctx);
    return {
      inline: [link(to, [text(title)]), ...(r.nodes.length ? [text(": "), ...r.nodes] : [])],
      blocks: [],
    };
  }
  // <DataModel /> (DOC-1883) -> the walk as numbered steps, then the objects as
  // a list of links, each with its links in words. Both are read from the
  // component's own data, so they cannot drift.
  if (name === "DataModel") {
    const item = (children) => ({ type: "listItem", spread: false, children: [paragraph(children)] });
    return {
      inline: [],
      blocks: [
        paragraph([text("From sign-up to first payment:")]),
        { type: "list", ordered: true, start: 1, spread: false, children: DATA_MODEL_STORY.map((s) => item([text(s.text)])) },
        paragraph([text("Objects of the Swan data model, each with the page that explains it:")]),
        {
          type: "list",
          ordered: false,
          spread: false,
          children: DATA_MODEL_NODES.map((n) => item([link(n.to, [text(n.label)]), text(` (${n.section}): ${n.say}`)])),
        },
      ],
    };
  }
  // The blocks of How Swan works (DOC-1883, src/components/HowSwanWorks).
  // A row -> "**Title**: line", its title a link when it has a page.
  if (["Party", "Surface", "Environment", "NextLink"].includes(name)) {
    const to = stringAttr(node, "to");
    const title = [text(stringAttr(node, "title") ?? "")];
    const r = transformInline(node.children, ctx);
    return { inline: [to ? link(to, title) : strong(title), ...(r.nodes.length ? [text(": "), ...r.nodes] : [])], blocks: [] };
  }
  // A group of rows -> its title, if any, then the rows as a list.
  if (["Parties", "SurfaceGroup", "Environments", "NextDoor"].includes(name)) {
    const rows = descendantsNamed(node, new Set(["Party", "Surface", "Environment", "NextLink"]), new Set([name]));
    const items = rows.map((child) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(child, ctx).inline)] }));
    const audience = { ops: "Operations", dev: "Developers" }[stringAttr(node, "audience")];
    const title = [audience, stringAttr(node, "title")].filter(Boolean).join(": ");
    return {
      inline: [],
      blocks: [
        ...(title ? [paragraph([strong([text(title)])])] : []),
        { type: "list", ordered: false, spread: false, children: items },
        ...(name === "Environments" ? [paragraph([text("Nothing transfers between Sandbox and Live.")])] : []),
      ],
    };
  }
  if (name === "Surfaces" || name === "NextDoors") {
    const groups = descendantsNamed(node, new Set([name === "Surfaces" ? "SurfaceGroup" : "NextDoor"]), new Set([name]));
    return { inline: [], blocks: groups.flatMap((g) => renderElement(g, ctx).blocks) };
  }
  if (name === "UserConsent")
    return {
      inline: [],
      blocks: [paragraph([strong([text(stringAttr(node, "title") ?? "")])]), ...transformChildrenAuto(node.children, ctx)],
    };
  // The blocks of Become a partner (DOC-1883, src/components/BecomePartner).
  if (["QuestionCard", "ModelParty", "Contract", "Rate", "CountryOption"].includes(name)) {
    const attr = (k) => stringAttr(node, k) ?? "";
    const WHO = { you: "you", user: "your users", swan: "Swan" };
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    const body = transformInline(node.children, ctx).nodes;
    const row = {
      QuestionCard: () => [link(attr("to"), [text(attr("title"))]), text(": "), ...body],
      ModelParty: () => [strong([text(attr("title"))]), text(": "), ...body, text(`. ${attr("say")}`)],
      Contract: () => {
        const [a, b] = attr("between").split(" ");
        return [strong([text(cap(`${WHO[a]} and ${WHO[b]}`))]), text(`: ${attr("title")} (rate ${attr("rate")}). `), ...body];
      },
      Rate: () => [strong([text(`Rate ${attr("n")}`)]), text(`: ${WHO[attr("from")]} pay${attr("from") === "swan" ? "s" : ""} ${WHO[attr("to")]}. ${attr("what")}, based on `), ...body, text(".")],
      CountryOption: () => [strong([text(attr("label"))]), text(`: ${attr("status")}. `), ...body, text(" "), link(attr("to"), [text(attr("page"))])],
    }[name];
    return { inline: row(), blocks: [] };
  }
  if (["QuestionCards", "PartnerModel", "Rates", "CountryStep"].includes(name)) {
    const rows = descendantsNamed(node, new Set(["QuestionCard", "ModelParty", "Contract", "Rate", "CountryOption"]), new Set([name]));
    const title = stringAttr(node, "title");
    return {
      inline: [],
      blocks: [
        ...(title ? [paragraph([strong([text(title)])])] : []),
        { type: "list", ordered: false, spread: false, children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })) },
      ],
    };
  }
  if (name === "Commitments" || name === "Operations") {
    const groups = descendantsNamed(node, new Set([name.slice(0, -1)]), new Set([name]));
    return {
      inline: [],
      blocks: groups.flatMap((g) => [paragraph([strong([text(stringAttr(g, "title") ?? "")])]), ...transformChildrenAuto(g.children, ctx)]),
    };
  }
  // The blocks of Country coverage (DOC-1883, src/components/CountryCoverage).
  // The map -> its counts; the countries themselves are in the table.
  if (name === "CoverageMap") {
    const n = (key) => COUNTRIES.filter((c) => c[key]).length;
    return {
      inline: [],
      blocks: [paragraph([text(`Number of countries: ${COUNTRIES.length} with accounts, ${n("cards")} with cards, ${n("localIbans")} with local IBANs, ${n("applePay")} with Apple Pay, and ${n("googlePay")} with Google Pay.`)])],
    };
  }
  if (name === "CoverageTable") {
    const row = (cells) => ({ type: "tableRow", children: cells.map((c) => ({ type: "tableCell", children: [typeof c === "string" ? text(c) : c] })) });
    const yes = (v) => (v ? "Yes" : "No");
    return {
      inline: [],
      blocks: [
        {
          type: "table",
          children: [
            row(["Country", "Accounts", "Cards", "Local IBANs", "Apple Pay", "Google Pay"]),
            ...COUNTRIES.map((c) => row([c.name, "Yes", yes(c.cards), c.localIbans ? inlineCode(c.iso2) : "No", yes(c.applePay), yes(c.googlePay)])),
          ],
        },
      ],
    };
  }
  if (["Available", "Eligible", "Ineligible"].includes(name))
    return { inline: [text({ Available: "Yes", Eligible: "Eligible", Ineligible: "Not eligible" }[name])], blocks: [] };
  if (name === "FeatureLine" || name === "AddressLine") {
    const title = stringAttr(node, name === "FeatureLine" ? "title" : "label") ?? "";
    return { inline: [strong([text(title)]), text(": "), ...transformInline(node.children, ctx).nodes], blocks: [] };
  }
  if (name === "FeatureLines" || name === "AddressExample") {
    const wanted = new Set([name === "FeatureLines" ? "FeatureLine" : "AddressLine"]);
    const rows = descendantsNamed(node, wanted, new Set([name]));
    const rest = (node.children ?? []).filter((c) => !rows.includes(c) && !descendantsNamed(c, wanted).length);
    return {
      inline: [],
      blocks: [
        { type: "list", ordered: false, spread: false, children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })) },
        ...transformChildrenAuto(rest, ctx),
      ],
    };
  }
  // The blocks of Restricted businesses (DOC-1883, src/components/RestrictedBusinesses).
  // A legal text: the wrappers go, every word stays.
  if (["RestrictedActivities", "ActivityGroup", "ActivityCategory"].includes(name))
    return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (name === "Note") {
    const title = stringAttr(node, "title");
    return { inline: [...(title ? [strong([text(title)]), text(": ")] : []), ...transformInline(node.children, ctx).nodes], blocks: [] };
  }
  if (name === "ReadingNotes" || name === "NoteCards") {
    const notes = descendantsNamed(node, new Set(["Note"]), new Set([name]));
    return { inline: [], blocks: notes.map((n) => paragraph(renderElement(n, ctx).inline)) };
  }
  // The blocks of License and regulatory status (DOC-1883, src/components/LicenseStatus).
  if (["PartDoor", "LicenseFact", "StatusCard"].includes(name)) {
    const attr = (k) => stringAttr(node, k) ?? "";
    const body = transformInline(node.children, ctx).nodes;
    const row = {
      PartDoor: () => [link(attr("to"), [text(attr("title"))]), text(": "), ...body],
      LicenseFact: () => [strong([text(attr("label"))]), text(": "), ...body, ...(attr("note") ? [text(` (${attr("note")})`)] : [])],
      StatusCard: () => [strong([text(attr("country"))]), text(": You'll operate as a "), strong([text(attr("status"))]), text(". "), ...body, text(" "), link(attr("to"), [text(attr("page"))])],
    }[name];
    return { inline: row(), blocks: [] };
  }
  if (["PartDoors", "LicenseCard", "StatusCards"].includes(name)) {
    const rows = descendantsNamed(node, new Set(["PartDoor", "LicenseFact", "StatusCard"]), new Set([name]));
    const title = stringAttr(node, "title");
    return {
      inline: [],
      blocks: [
        ...(title ? [paragraph([strong([text(title)]), text(`: ${stringAttr(node, "by") ?? ""}`)])] : []),
        { type: "list", ordered: false, spread: false, children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })) },
      ],
    };
  }
  if (name === "Roles") {
    const groups = descendantsNamed(node, new Set(["Role"]), new Set([name]));
    return {
      inline: [],
      blocks: groups.flatMap((g) => [paragraph([strong([text(stringAttr(g, "title") ?? "")])]), ...transformChildrenAuto(g.children, ctx)]),
    };
  }
  // The blocks of Orias registration (DOC-1883, src/components/OriasRegistration).
  if (["OriasFact", "Wait", "LaneStep", "Answer", "Moment", "HelpLine", "Blank"].includes(name)) {
    const attr = (k) => stringAttr(node, k) ?? "";
    const WHO = { you: "You", swan: "Swan", orias: "Orias" };
    const body = transformInline(node.children, ctx).nodes;
    const row = {
      OriasFact: () => [strong([text(attr("label"))]), text(": "), ...body, ...(attr("note") ? [text(` (${attr("note")})`)] : [])],
      Wait: () => [strong([text(attr("title"))]), text(": "), ...body],
      LaneStep: () => [strong([text(WHO[attr("kind")])]), text(": "), link(attr("to"), body)],
      Answer: () => [text("Choose "), strong([text(attr("choose"))]), text(": "), ...body],
      Moment: () => [strong([text(attr("title"))]), text(". "), ...body],
      HelpLine: () => [strong([text(attr("title"))]), text(/[?.!]$/.test(attr("title")) ? " " : ": "), ...body],
      Blank: () => body,
    }[name]();
    return name === "HelpLine" ? { inline: [], blocks: [paragraph(row)] } : { inline: row, blocks: [] };
  }
  if (["OriasCard", "Waits", "Lanes", "Answers", "Moments"].includes(name)) {
    const rows = descendantsNamed(node, new Set(["OriasFact", "Wait", "LaneStep", "Answer", "Moment"]), new Set([name]));
    const helps = descendantsNamed(node, new Set(["SwanHelp"]), new Set([name]));
    return {
      inline: [],
      blocks: [
        {
          type: "list",
          ordered: ["Lanes", "Answers", "Moments"].includes(name),
          start: Number(stringAttr(node, "from") ?? 1),
          spread: false,
          children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })),
        },
        ...helps.flatMap((h) => [paragraph([strong([text(stringAttr(h, "title") ?? "")])]), ...transformChildrenAuto(h.children, ctx)]),
      ],
    };
  }
  if (name === "ProofDoc" || name === "ProofRoute") {
    const attr = (k) => stringAttr(node, k);
    const from = attr("from");
    return {
      inline: [],
      blocks: [
        paragraph([strong([text(attr("title") ?? "")]), text(`${attr("fr") ? ` (${attr("fr")})` : ""}${from ? `, from ${from === "swan" ? "Swan" : "you"}` : ""}`)]),
        ...transformChildrenAuto(node.children, ctx),
        ...(attr("proof") ? [paragraph([text(`Proof: ${attr("proof")}`)])] : []),
      ],
    };
  }
  if (["ProofDocs", "ProofRoutes", "StepSide", "StepText", "Shot"].includes(name)) return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (name === "FillIn") return { inline: [], blocks: [blockquote(transformChildrenAuto(node.children, ctx))] };
  // The blocks of Brand and communication rules (DOC-1883, src/components/BrandRules).
  if (["Mention", "Ability", "OfferNote"].includes(name)) {
    const attr = (k) => stringAttr(node, k) ?? "";
    const body = transformInline(node.children, ctx).nodes;
    const row = {
      Mention: () => [strong([text(`${attr("where")}: ${attr("rule").toLowerCase()}`)]), text(". "), ...body],
      Ability: () => [strong([text(attr("title"))]), text(": "), ...body, ...(attr("sure") ? [text(` Make sure to ${attr("sure")}`)] : [])],
      OfferNote: () => [text(`"${attr("shows")}": `), ...body],
    }[name]();
    return { inline: row, blocks: [] };
  }
  if (["Mentions", "Abilities", "OfferExample"].includes(name)) {
    const rows = descendantsNamed(node, new Set(["Mention", "Ability", "OfferNote"]), new Set([name]));
    return {
      inline: [],
      blocks: [
        ...(name === "OfferExample" ? [paragraph([text("What the example offer page of a partner, MyBrand, shows, and what each part means:")])] : []),
        { type: "list", ordered: name !== "Mentions", spread: false, children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })) },
      ],
    };
  }
  if (["RuleSet", "Tell", "Wording"].includes(name)) {
    const title = text(stringAttr(node, "title") ?? "");
    const to = stringAttr(node, "to");
    const avoid = stringAttr(node, "kind") === "avoid" ? [text(", words to avoid")] : [];
    return { inline: [], blocks: [paragraph([strong([to ? link(to, [title]) : title, ...avoid])]), ...transformChildrenAuto(node.children, ctx)] };
  }
  if (["RuleSets", "TellUsers", "Limits", "Limit", "Allowed", "Wordings"].includes(name)) return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  // The blocks of Protections (DOC-1883, src/components/Protections).
  if (name === "Protects") return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (name === "Protect") {
    const title = strong([text(stringAttr(node, "title") ?? "")]);
    if (stringAttr(node, "kind") === "both") return { inline: [], blocks: [paragraph([title, text(" "), ...transformInline(node.children, ctx).nodes, text(".")])] };
    return { inline: [], blocks: [paragraph([title, text(":")]), ...transformChildrenAuto(node.children, ctx)] };
  }
  if (name === "Situation") {
    return { inline: [...transformInline(node.children, ctx).nodes, text(": "), link(stringAttr(node, "to") ?? "", [text(stringAttr(node, "title") ?? "")])], blocks: [] };
  }
  if (name === "Situations") {
    const rows = descendantsNamed(node, new Set(["Situation"]), new Set([name]));
    return { inline: [], blocks: [{ type: "list", ordered: false, spread: false, children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })) }] };
  }
  // The ones of Data protection, same file.
  if (name === "FactCards") return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (name === "FactCard") {
    return { inline: [], blocks: [paragraph([strong([text(stringAttr(node, "title") ?? "")]), text(": "), ...transformInline(node.children, ctx).nodes])] };
  }
  if (name === "InEuropeFact") return { inline: [text(`${stringAttr(node, "title") ?? ""} `), ...transformInline(node.children, ctx).nodes], blocks: [] };
  if (name === "InEurope") {
    const rows = descendantsNamed(node, new Set(["InEuropeFact"]), new Set([name]));
    return {
      inline: [],
      blocks: [
        { type: "list", ordered: false, spread: false, children: rows.map((r) => ({ type: "listItem", spread: false, children: [paragraph(renderElement(r, ctx).inline)] })) },
        paragraph([text(stringAttr(node, "note") ?? "")]),
      ],
    };
  }
  if (name === "AccessTeams") return { inline: [], blocks: [paragraph([text(`${stringAttr(node, "title") ?? ""}:`)]), ...transformChildrenAuto(node.children, ctx)] };
  if (name === "KeepFor") {
    const [first, ...rest] = transformChildrenAuto(node.children, ctx);
    return { inline: [], blocks: [paragraph([strong([text(stringAttr(node, "time") ?? "")]), text(" "), ...(first?.children ?? [])]), ...rest] };
  }
  if (name === "LinkBox") {
    const attr = (k) => stringAttr(node, k) ?? "";
    return { inline: [], blocks: [paragraph([strong([text(attr("title"))]), text(": "), ...transformInline(node.children, ctx).nodes, text(" "), link(attr("to"), [text(attr("action"))])])] };
  }
  if (name === "TypeLegend")
    return {
      inline: [],
      blocks: [
        paragraph([
          text(
            "Page types: concepts explain how a feature works; guides walk through one task, step by step; resources list values to look up."
          ),
        ]),
      ],
    };

  // <Term>inner</Term> -> inner text, tooltip dropped.
  if (name === "Term") {
    const r = transformInline(node.children, ctx);
    return { inline: r.nodes, blocks: r.blocks };
  }

  // <Link to="X">children</Link> -> [children](X).
  if (name === "Link") {
    const to = stringAttr(node, "to") ?? stringAttr(node, "href") ?? "";
    const r = transformInline(node.children, ctx);
    const label = r.nodes.length ? r.nodes : [text(mdToString(node) || to)];
    return { inline: [link(to, label)], blocks: r.blocks };
  }

  // <Tabs><TabItem label="X">...</TabItem></Tabs> -> ## X sections, preceded by
  // a lead-in so an AI reader sees the sections as alternatives, not sequential
  // content. The lead-in is an emphasis paragraph, not a heading, so it stays
  // out of the page's heading outline/TOC. Only emitted for 2+ tabs: a single
  // tab isn't a choice. groupId/value are intentionally dropped (out of scope).
  if (name === "Tabs") {
    const blocks = [];
    // Count TabItems via descendants so the lead-in fires whether MDX parsed
    // them as flow children (block-separated, the common case) or inline
    // elements (tight, no blank lines between them).
    const tabCount = descendantsNamed(node, new Set(["TabItem"]), new Set(["Tabs"])).length;
    if (tabCount >= 2)
      blocks.push(
        paragraph([emphasis([text(`Choose one of the following ${tabCount} options:`)])])
      );
    for (const child of node.children ?? []) {
      if (child.type === "mdxJsxFlowElement" && child.name === "TabItem") {
        blocks.push(...renderTabItem(child, ctx));
      } else {
        blocks.push(...transformBlock(child, ctx));
      }
    }
    return { inline: [], blocks };
  }
  if (name === "TabItem") return { inline: [], blocks: renderTabItem(node, ctx) };

  // Net-new mockup components: visible TODO marker, no JSX leak.
  if (MOCKUP_COMPONENTS.has(name))
    return { inline: [], blocks: [html(`<!-- TODO: render ${name} -->`)] };

  // Imported partial (.md/.mdx) -> inline its transformed content. String-valued
  // attributes become props so the partial's {props.x} expressions resolve.
  const target = ctx.imports[name];
  if (target && /\.mdx?$/.test(target)) {
    const props = {};
    for (const a of node.attributes ?? [])
      if (a.type === "mdxJsxAttribute" && typeof a.value === "string") props[a.name] = a.value;
    const blocks = inlinePartial(target, ctx, props);
    return { inline: [], blocks };
  }

  // Raw HTML elements.
  if (name === "a") return renderAnchor(node, ctx);
  if (name === "br")
    return ctx.inTableCell ? { inline: [html("<br>")], blocks: [] } : { inline: [brk()], blocks: [] };
  if (name === "b" || name === "strong") {
    const r = transformInline(node.children, ctx);
    return { inline: [strong(r.nodes)], blocks: r.blocks };
  }
  if (name === "i" || name === "em") {
    const r = transformInline(node.children, ctx);
    return { inline: [emphasis(r.nodes)], blocks: r.blocks };
  }
  if (name === "code") return { inline: [inlineCode(codeText(node, ctx))], blocks: [] };
  if (name === "span") {
    const r = transformInline(node.children, ctx);
    return { inline: r.nodes, blocks: r.blocks };
  }
  if (name === "img") {
    const alt = stringAttr(node, "alt");
    const src = stringAttr(node, "src");
    if (src) return { inline: [image(src, alt)], blocks: [] };
    // <img src={require('./x.png').default} /> -> best-effort path extraction.
    const expr = exprAttr(node, "src");
    const m = expr && /require\(\s*['"]([^'"]+)['"]\s*\)/.exec(expr);
    if (m) return { inline: [image(m[1], alt)], blocks: [] };
    return rawFallback(node, ctx);
  }
  if (name === "p") {
    const r = transformInline(node.children, ctx);
    return { inline: [], blocks: [paragraph(r.nodes), ...r.blocks] };
  }
  if (name === "ul" || name === "ol")
    return { inline: [], blocks: [renderHtmlList(node, ctx)] };
  if (name === "table")
    return { inline: [], blocks: [renderHtmlTable(node, ctx)] };
  if (UNWRAP_BLOCK.has(name))
    return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  if (RAW_HTML_FALLBACK.has(name)) return rawFallback(node, ctx);

  // Unknown PascalCase component with no import: warn, render children.
  if (/^[A-Z]/.test(name)) {
    ctx.warnings.push(`Unhandled component <${name}> in ${ctx.sourceLabel}`);
    return { inline: [], blocks: transformChildrenAuto(node.children, ctx) };
  }

  // Unknown lowercase tag: preserve as raw HTML, transform children.
  return rawFallback(node, ctx);
}

function renderTabItem(node, ctx) {
  const label = stringAttr(node, "label") ?? stringAttr(node, "value") ?? "";
  return [heading(2, [text(label)]), ...transformBlocks(node.children, ctx)];
}

function renderAnchor(node, ctx) {
  const href = stringAttr(node, "href") ?? "";
  const decoded = explorerDecoded(href);
  if (decoded) {
    return {
      inline: [link(href, [text("Open in API Explorer")])],
      blocks: [code("graphql", decoded)],
    };
  }
  const r = transformInline(node.children, ctx);
  const label = r.nodes.length ? r.nodes : [text(href)];
  return { inline: [link(href, label)], blocks: r.blocks };
}

// Text of a <code> element, with a `{props.x}` inside it resolved (any other
// expression stays as its source).
function codeText(node, ctx) {
  return (node.children ?? [])
    .map((c) => {
      if (c.type === "mdxTextExpression" || c.type === "mdxFlowExpression")
        return String(propValue(c.value, ctx) ?? c.value ?? "");
      return c.children ? codeText(c, ctx) : mdToString(c);
    })
    .join("");
}

// The items are collected as descendants: MDX parses an `<li>` that sits on
// one line, and every element inside a table cell, as an inline element
// wrapped in a paragraph, not as a flow child of the list.
function renderHtmlList(node, ctx) {
  const ordered = node.name === "ol";
  const items = descendantsNamed(node, new Set(["li"]), new Set(["ul", "ol"])).map((li) => ({
    type: "listItem",
    spread: false,
    children: transformChildrenAuto(li.children, ctx),
  }));
  return { type: "list", ordered, spread: false, children: items };
}

// A table cell takes inline nodes only, and a block left in one is dropped
// without a warning. Write block content the way the sources write it in a
// cell: a paragraph as its content, a list as an inline HTML list
// (<ul><li>item</li></ul>, nesting kept), and <br><br> between two paragraphs.
// A code block or a table cannot sit in a cell and is left out.
function cellInline(blocks) {
  const out = [];
  let afterText = false;
  for (const b of blocks ?? []) {
    if (b.type === "blockquote") {
      const inner = cellInline(b.children);
      if (!inner.length) continue;
      if (afterText) out.push(html("<br><br>"));
      out.push(...inner);
      afterText = true;
    } else if (b.type === "paragraph" || b.type === "heading") {
      const inner = oneLine(b.children);
      if (!inner.length) continue;
      if (afterText) out.push(html("<br><br>"));
      out.push(...inner);
      afterText = true;
    } else if (b.type === "list") {
      const tag = b.ordered ? "ol" : "ul";
      out.push(html(`<${tag}>`));
      for (const li of b.children ?? []) out.push(html("<li>"), ...cellInline(li.children), html("</li>"));
      out.push(html(`</${tag}>`));
      afterText = false;
    } else if (b.type === "html") {
      out.push(b);
    }
  }
  return out;
}

// Inline nodes on one line: a row of a GFM table cannot hold a line ending.
function oneLine(nodes) {
  return (nodes ?? []).map((n) => {
    if (n.type === "break") return html("<br>");
    if (n.type === "text" || n.type === "inlineCode")
      return { ...n, value: n.value.replace(/[ \t]*\r?\n[ \t]*/g, " ") };
    return n.children ? { ...n, children: oneLine(n.children) } : n;
  });
}

// Collect descendant JSX elements (flow OR inline) whose name is in `names`,
// without descending into a matched element or into a `stop` boundary. Needed
// because MDX parses `<td>` inside `<tr>` as an inline element wrapped in a
// paragraph, not as a flow child.
function descendantsNamed(node, names, stop) {
  const out = [];
  const walk = (n) => {
    for (const c of n.children ?? []) {
      const isEl = c.type === "mdxJsxFlowElement" || c.type === "mdxJsxTextElement";
      if (isEl && names.has(c.name)) {
        out.push(c);
        continue;
      }
      if (isEl && stop && stop.has(c.name)) continue;
      walk(c);
    }
  };
  walk(node);
  return out;
}

function renderHtmlTable(node, ctx) {
  const cellCtx = { ...ctx, inTableCell: true };
  const rows = descendantsNamed(node, new Set(["tr"]), new Set(["table"])).map((tr) => ({
    type: "tableRow",
    children: descendantsNamed(tr, new Set(["td", "th"]), new Set(["tr", "table"])).map((cell) => ({
      type: "tableCell",
      children: transformInline(cell.children, cellCtx).nodes,
    })),
  }));
  const width = rows.reduce((m, r) => Math.max(m, r.children.length), 0);
  // GFM tables require every row to have the same number of cells.
  for (const r of rows) while (r.children.length < width) r.children.push({ type: "tableCell", children: [] });
  return { type: "table", align: new Array(width).fill(null), children: rows };
}

function rawFallback(node, ctx) {
  const children = node.children ?? [];
  if (!children.length)
    return { inline: [], blocks: [html(reconstructTag(node, { selfClose: true }))] };
  const inner = transformChildrenAuto(children, ctx);
  return {
    inline: [],
    blocks: [html(reconstructTag(node)), ...inner, html(reconstructTag(node, { close: true }))],
  };
}

// Resolve, parse and transform an imported partial; wrap definition partials in
// a blockquote to match how the page renders them. Cycle-guarded.
function inlinePartial(absPath, ctx, props = {}) {
  const label = path.basename(absPath);
  if (ctx.stack.includes(absPath))
    return [html(`<!-- skipped recursive partial: ${label} -->`)];
  // Path-traversal guard (CWE-22): only read partials inside the content root.
  if (
    ctx.root &&
    absPath !== ctx.root &&
    !absPath.startsWith(ctx.root + path.sep)
  )
    return [html(`<!-- partial outside content root: ${label} -->`)];
  let raw;
  try {
    raw = ctx.readFile(absPath);
  } catch {
    return [html(`<!-- missing partial: ${label} -->`)];
  }
  const { content: body } = matter(raw);
  const tree = parseMdx(normalizeAdmonitions(body));
  const childCtx = {
    ...ctx,
    dir: path.dirname(absPath),
    imports: buildImportMap(tree, path.dirname(absPath)),
    stack: [...ctx.stack, absPath],
    sourceLabel: label,
    props,
  };
  const blocks = transformBlocks(tree.children, childCtx);
  const isDefinition = absPath.replace(/\\/g, "/").includes("/_shared/definitions/");
  return isDefinition ? [blockquote(blocks)] : blocks;
}

// Resolve a `{props.x}` expression against the current partial's props.
function propValue(exprValue, ctx) {
  if (!ctx.props) return undefined;
  const m = /^\s*props(?:\?\.|\.)([A-Za-z_$][\w$]*)\s*$/.exec(exprValue || "");
  return m ? ctx.props[m[1]] : undefined;
}

function transformChildrenAuto(children, ctx) {
  const kids = children ?? [];
  if (kids.some(isBlock)) return transformBlocks(kids, ctx);
  const r = transformInline(kids, ctx);
  if (!r.nodes.length) return r.blocks;
  return [paragraph(r.nodes), ...r.blocks];
}

function transformInline(nodes, ctx) {
  const out = [];
  const blocks = [];
  for (const n of nodes ?? []) {
    switch (n.type) {
      case "mdxTextExpression":
      // A lone `{props.x}` inside e.g. <th> parses as a flow expression even in
      // an inline slot; resolve it as a prop here too.
      case "mdxFlowExpression": {
        const v = propValue(n.value, ctx);
        if (v != null) out.push(text(String(v)));
        break; // other {expressions} dropped
      }
      case "mdxJsxTextElement":
      case "mdxJsxFlowElement": {
        const r = renderElement(n, ctx);
        out.push(...r.inline);
        // In a table cell a block is written in place, as inline nodes.
        if (ctx.inTableCell) out.push(...cellInline(r.blocks));
        else blocks.push(...r.blocks);
        break;
      }
      case "text":
      case "inlineCode":
      case "break":
      case "image":
      case "html":
        out.push(n);
        break;
      case "link": {
        // Markdown-syntax explorer links (not just <a> badges) get decoded too.
        const decoded = explorerDecoded(n.url);
        const r = transformInline(n.children, ctx);
        out.push({ ...n, children: r.nodes });
        blocks.push(...r.blocks);
        if (decoded) blocks.push(code("graphql", decoded));
        break;
      }
      case "emphasis":
      case "strong":
      case "delete":
      case "linkReference": {
        const r = transformInline(n.children, ctx);
        out.push({ ...n, children: r.nodes });
        blocks.push(...r.blocks);
        break;
      }
      default:
        if (n.children) {
          const r = transformInline(n.children, ctx);
          out.push({ ...n, children: r.nodes });
          blocks.push(...r.blocks);
        } else {
          out.push(n);
        }
    }
  }
  return { nodes: out, blocks };
}

function renderAdmonition(node, ctx) {
  const type = ADMONITION[node.name];
  if (!type) return transformBlocks(node.children, ctx); // unknown directive: unwrap
  let children = node.children ?? [];
  let title;
  if (children[0]?.data?.directiveLabel) {
    title = mdToString(children[0]);
    children = children.slice(1);
  }
  const inner = transformBlocks(children, ctx);
  // html node, not text: the `[!TYPE]` marker must not be escaped to `\[!TYPE]`.
  const bq = [paragraph([html(`[!${type}]`)])];
  if (title) bq.push(paragraph([strong([text(title)])]));
  bq.push(...inner);
  return [blockquote(bq)];
}

// A concept diagram (a ```flowmap fence in graph mode, DOC-1884) -> what it
// teaches, as text: one sentence per link, and every concept and page as a
// link. The other flowmap modes are lists of pages and stay as their JSON
// (manifest §9).
function renderConceptDiagram(node) {
  let spec;
  try {
    spec = JSON.parse(node.value);
  } catch {
    return null;
  }
  if (!spec || spec.mode !== "graph" || !Array.isArray(spec.nodes)) return null;
  const item = (children) => ({ type: "listItem", spread: false, children });
  const list = (items) => ({ type: "list", ordered: false, spread: false, children: items });
  const ref = (n) => (n.to ? link(n.to, [text(n.title)]) : text(n.title));
  const concept = (n, lead) => [
    ...(lead ? [text(lead + " ")] : []),
    ref(n),
    ...(n.desc ? [text(": " + n.desc)] : []),
  ];

  if (spec.layout === "map") {
    const says = (spec.links ?? [])
      .filter((l) => l.say)
      .map((l) =>
        item([
          paragraph([
            text(l.say),
            ...(l.link ? [text(" ("), link(l.link.to, [text(l.link.text)]), text(")")] : []),
          ]),
        ])
      );
    return [
      paragraph([text("How these concepts relate:")]),
      list(says),
      paragraph([text("The concepts, each with the page that explains it:")]),
      list(spec.nodes.map((n) => item([paragraph(concept(n))]))),
    ];
  }

  if (spec.layout === "outline") {
    const pages = (n) => {
      if (!n.pages?.length) return [];
      const out = [text((n.desc ? " " : ": ") + "Pages: ")];
      n.pages.forEach((p, i) => {
        if (i) out.push(text(", "));
        out.push(link(p.to, [text(p.title)]));
        if (p.desc) out.push(text(" (" + p.desc + ")"));
      });
      out.push(text("."));
      return out;
    };
    const items = [];
    spec.nodes.forEach((n, k) => {
      const children = [paragraph([...concept(n), ...pages(n)])];
      if (n.subs?.length)
        children.push(list(n.subs.map((s) => item([paragraph([...concept(s, s.rel), ...pages(s)])]))));
      items.push(item(children));
      if (n.next?.say && spec.nodes[k + 1]) items.push(item([paragraph([text(n.next.say)])]));
    });
    return [list(items)];
  }

  if (spec.layout === "lifecycle") {
    const titleOf = (id) => spec.nodes.find((n) => n.id === id)?.title ?? id;
    const statuses = spec.nodes.map((n) =>
      item([
        paragraph([
          inlineCode(n.title),
          ...(n.end ? [text(" (final status)")] : []),
          ...(n.desc ? [text(": " + n.desc)] : []),
        ]),
      ])
    );
    const moves = [
      ...(spec.starts ?? []).map((s) =>
        item([paragraph([text("Starts as "), inlineCode(titleOf(s.to)), text(": " + s.when + ".")])])
      ),
      ...(spec.edges ?? []).map((e) =>
        item([paragraph([text(e.say ?? `${titleOf(e.from)} to ${titleOf(e.to)}: ${e.when}.`)])])
      ),
    ];
    return [
      paragraph([text("Statuses:")]),
      list(statuses),
      paragraph([text("Transitions:")]),
      list(moves),
    ];
  }
  return null;
}

function transformBlock(node, ctx) {
  switch (node.type) {
    case "yaml":
    case "mdxjsEsm":
      return [];
    case "mdxFlowExpression": {
      const v = propValue(node.value, ctx);
      return v != null ? [paragraph([text(String(v))])] : [];
    }
    case "mdxJsxFlowElement": {
      const r = renderElement(node, ctx);
      const out = [];
      if (r.inline.length) out.push(paragraph(r.inline));
      out.push(...r.blocks);
      return out;
    }
    case "containerDirective":
    case "leafDirective":
      return renderAdmonition(node, ctx);
    case "paragraph":
    case "heading": {
      const r = transformInline(node.children, ctx);
      // A paragraph that held only block elements (a list written on one
      // line) leaves no text: emit the blocks alone, not an empty paragraph.
      if (node.type === "paragraph" && r.blocks.length && !mdToString({ children: r.nodes }).trim() && !r.nodes.some((n) => n.type === "image" || n.type === "html"))
        return r.blocks;
      return [{ ...node, children: r.nodes }, ...r.blocks];
    }
    case "blockquote":
      return [{ ...node, children: transformBlocks(node.children, ctx) }];
    case "list":
      return [
        {
          ...node,
          children: (node.children ?? []).map((li) => ({
            ...li,
            children: transformBlocks(li.children, ctx),
          })),
        },
      ];
    case "table":
      return [
        {
          ...node,
          children: (node.children ?? []).map((row) => ({
            ...row,
            children: (row.children ?? []).map((cell) => ({
              ...cell,
              children: transformInline(cell.children, { ...ctx, inTableCell: true }).nodes,
            })),
          })),
        },
      ];
    case "code":
      if (node.lang === "flowmap") return renderConceptDiagram(node) ?? [node];
      return [node];
    case "thematicBreak":
    case "html":
    case "definition":
      return [node];
    default:
      if (node.children)
        return [{ ...node, children: transformBlocks(node.children, ctx) }];
      return [node];
  }
}

function transformBlocks(nodes, ctx) {
  const out = [];
  for (const n of nodes ?? []) out.push(...transformBlock(n, ctx));
  return out;
}

// ---------------------------------------------------------------------------
// Serialisation
// ---------------------------------------------------------------------------

// Last-resort net: strip any residual MDX node so mdast-util-to-markdown (which
// throws on unknown nodes) can't crash a build. The transform should leave none;
// this just guarantees it.
const RESIDUAL_MDX = new Set([
  "mdxjsEsm",
  "mdxFlowExpression",
  "mdxTextExpression",
  "mdxJsxFlowElement",
  "mdxJsxTextElement",
]);
function sanitize(node) {
  if (!node.children) return node;
  node.children = node.children
    .filter((c) => !RESIDUAL_MDX.has(c.type))
    .map(sanitize);
  return node;
}

function serialize(root) {
  return toMarkdown(root, {
    extensions: [gfmToMarkdown()],
    bullet: "-",
    listItemIndent: "one",
    rule: "-",
    fence: "`",
    fences: true,
    emphasis: "_",
    strong: "*",
    resourceLink: true,
  });
}

function renderFrontmatter(data) {
  if (!data || Object.keys(data).length === 0) return "";
  // gray-matter passes every key straight through (uses js-yaml under the hood).
  return matter.stringify("", data).trimEnd();
}

const defaultReadFile = (p) => fs.readFileSync(p, "utf8");

/**
 * Render an MDX page source to plain markdown.
 * @param {string} source raw .mdx file contents (with frontmatter)
 * @param {object} [opts]
 * @param {string} [opts.dir] directory of the source file (for partial imports)
 * @param {(absPath:string)=>string} [opts.readFile] FS reader (injectable for tests)
 * @param {string} [opts.root] Content root; partials resolving outside it are refused (CWE-22 guard)
 * @param {string[]} [opts.warnings] sink for unhandled-component warnings
 * @param {string} [opts.sourceLabel] label used in warnings
 * @returns {string} markdown with a YAML frontmatter head
 */
export function render(source, opts = {}) {
  const { data, content: body } = matter(source);
  const tree = parseMdx(normalizeAdmonitions(body));
  const ctx = {
    dir: opts.dir || ".",
    root: opts.root ? path.resolve(opts.root) : null,
    readFile: opts.readFile || defaultReadFile,
    imports: buildImportMap(tree, opts.dir || "."),
    stack: [],
    warnings: opts.warnings || [],
    sourceLabel: opts.sourceLabel || "(page)",
    inTableCell: false,
  };
  const blocks = transformBlocks(tree.children, ctx);
  const md = serialize(sanitize({ type: "root", children: blocks }));
  const head = renderFrontmatter(data);
  return (head ? head + "\n\n" : "") + md.trim() + "\n";
}
