// Gives the glossary page its markup (the user's picks of 30 December 2026,
// round 1: `1B 2C 3C 4B 5D 6A 7A 8C 9C 10B 11C 12C 13B 14C 15A`).
//
// docs/get-started/glossary.mdx is NOT edited: its `## Name {#id}` lines are
// read by plugins/ia-glossary-terms (every <Term> link and tooltip) and by the
// .md mirror. This plugin works on the page as it is built:
//
//   <h1>
//   <div class="gl">
//     .gl-band   the "Swan data model" section, as one linked card
//     .gl-bar    the filter box, the count, the "By topic / A to Z" switch
//     .gl-chips  one chip a product
//     .gl-list   one .gl-sec a topic (a box with a band), one .gl-e a term:
//                .gl-e__n  the name (the page's own heading, with its id),
//                          the short form as a chip, the link as a typed chip
//                .gl-e__x  the definition
//
// THE ANCHORS: every heading of the page is kept, as a heading, with its id,
// and none is ever hidden by the stylesheet. A term reached by its link is
// therefore found by the browser with no script. The script
// (src/clientModules/glossary.js) only filters, reorders, and marks.
//
// A topic's h2 is one of three things:
//   a term with terms under it (Card): the band says its name, and the h2 is the first term
//   a name only (Accounts, Account onboarding): the h2 is the band
//   a term alone (Billing): terms alone that follow each other share one box, with no band
const fs = require("fs");
const path = require("path");

const DOCS_DIR = path.join(__dirname, "..", "..", "docs");
const PAGE = "docs/get-started/glossary.mdx";
const DATA_MODEL = "data-model";
// A product is the first part of a route. The order is the order of the chips.
const AREAS = [
  ["accounts", "Accounts"],
  ["cards", "Cards"],
  ["payments", "Payments"],
  ["users", "Users"],
  ["build", "Developer resources"],
  ["get-started", "Get started"],
];
const AREA_LABEL = Object.fromEntries(AREAS);
// A term with no link, no topic, and no term under it has no product to read: it is given here.
const AREA_BY_HAND = { "legal-representative": "accounts" };

const el = (tagName, properties, children) => ({ type: "element", tagName, properties: properties || {}, children: children || [] });
const tx = (value) => ({ type: "text", value });
const isEl = (node, name) => node.type === "element" && (!name || node.tagName === name);
const textOf = (node) => (node.type === "text" ? node.value : (node.children || []).map(textOf).join(""));
const plural = (n) => `${n} ${n === 1 ? "term" : "terms"}`;
const icon = (cls, shapes) => el("svg", { className: [cls], viewBox: "0 0 24 24", ariaHidden: "true" }, shapes);
const arrow = () => icon("gl-ic", [el("path", { d: "M5 12h14" }), el("path", { d: "m13 6 6 6-6 6" })]);

// The type of the page a term links to: the rule of plugins/ia-link-previews and
// of typeChip and areaKind in src/components/rail/resolve.js.
function kindOf(href) {
  const route = String(href).split("#")[0].replace(/\/+$/, "");
  if (route.includes("/concepts/") || route.endsWith("/concepts")) return { icon: "concept", label: "Concept" };
  if (route.includes("/guides/") || route.endsWith("/guides")) return { icon: "guide", label: "Guide" };
  if (route.includes("/reference/") || route.endsWith("/reference")) return { icon: "ref", label: "Resource" };
  const first = route.split("/")[1];
  if (first === "build") return { icon: "area-build", label: "Developer resources" };
  if (first === "get-started") return { icon: "area-get-started", label: "Get started" };
  return { icon: "area-product", label: "Product" };
}

// The title of the linked page, for the chip's tooltip. No title found: no tooltip.
const titles = {};
function titleOf(href) {
  const route = String(href).split("#")[0].replace(/\/+$/, "");
  if (route in titles) return titles[route];
  let title = "";
  for (const file of [`${route}.mdx`, `${route}.md`, `${route}/index.mdx`, `${route}/index.md`]) {
    const full = path.join(DOCS_DIR, file);
    if (!full.startsWith(DOCS_DIR + path.sep) || !fs.existsSync(full)) continue;
    const m = fs.readFileSync(full, "utf8").match(/^---\n[\s\S]*?^title:\s*(.+?)\s*$[\s\S]*?^---/m);
    if (m) title = m[1].replace(/^["']|["']$/g, "");
    break;
  }
  titles[route] = title;
  return title;
}

// kindOf and titleOf are shared: plugins/ia-glossary-terms gives the same type
// and title to the card of a marked term.
module.exports = Object.assign(function glossary() {
  return (tree, file) => {
    const source = String(file.path || (file.history && file.history[0]) || "").split(path.sep).join("/");
    if (!source.endsWith(PAGE)) return;

    // ---------- read the page: a term is a heading and what follows it ----------
    const esm = []; // imports stay at the top level of the file
    const lead = []; // the page title
    const topics = [];
    let dataModel = null;
    let topic = null;
    let term = null;
    for (const node of tree.children) {
      if (node.type === "mdxjsEsm") { esm.push(node); continue; }
      if (node.type === "text" && !node.value.trim()) continue;
      if (isEl(node, "hr")) { term = null; continue; } // the line between two topics: the box says it now
      if (isEl(node, "h2") || isEl(node, "h3")) {
        const id = node.properties && node.properties.id;
        if (!id) return; // a heading with no id: leave the page as written (the checker flags the heading)
        const link = node.children.find((c) => isEl(c, "a"));
        const label = textOf(node).trim();
        const short = label.match(/^(.*?)\s*\(([^)]+)\)$/); // "Know Your Customer (KYC)"
        term = {
          id, node, label, level: node.tagName === "h2" ? 2 : 3,
          href: (link && link.properties && link.properties.href) || "",
          long: short ? short[1] : "", abbr: short ? short[2] : "",
          body: [], parent: null, area: "",
        };
        if (id === DATA_MODEL) { dataModel = term; topic = null; continue; }
        if (term.level === 2) { topic = { head: term, terms: [term] }; topics.push(topic); }
        else if (topic) { term.parent = topic.head; topic.terms.push(term); }
        else return; // an h3 before any topic: not a shape this plugin knows
        continue;
      }
      if (term) term.body.push(node); else lead.push(node);
    }
    if (!topics.length) return;

    const all = topics.flatMap((t) => t.terms);
    all.forEach((t) => { t.defined = t.body.length > 0; });
    const defined = all.filter((t) => t.defined);

    // ---------- the product of a term: its page's, else its topic's, else its terms' ----------
    const areaOf = (href) => { const first = String(href || "").split("/")[1]; return AREA_LABEL[first] ? first : ""; };
    all.forEach((t) => { t.area = areaOf(t.href) || (t.parent ? areaOf(t.parent.href) : ""); });
    topics.forEach(({ head, terms }) => {
      if (head.area) return;
      const count = {};
      terms.slice(1).forEach((t) => { if (t.area) count[t.area] = (count[t.area] || 0) + 1; });
      head.area = Object.keys(count).sort((a, b) => count[b] - count[a])[0] || "";
    });
    all.forEach((t) => { if (!t.area) t.area = (t.parent && t.parent.area) || AREA_BY_HAND[t.id] || ""; });

    // ---------- one term ----------
    const entry = (t) => {
      // The name is plain text: the link moves to the chip under it, the short form to a chip beside it.
      t.node.children = t.abbr ? [tx(t.long), tx(" "), el("span", { className: ["gl-abbr"] }, [tx(t.abbr)])] : [tx(t.label)];
      const name = [t.node];
      // A to Z only: the topic the term comes from
      if (t.parent) name.push(el("span", { className: ["gl-in"] }, [el("span", {}, [tx("in ")]), tx(t.parent.label)]));
      if (t.href) {
        const kind = kindOf(t.href);
        const title = titleOf(t.href);
        name.push(
          el("a", { className: ["gl-kind"], href: t.href, dataKind: kind.icon, title: title || undefined, ariaLabel: title ? `${kind.label}: ${title}` : undefined }, [
            el("span", { className: ["ia-type-icon", `ia-type-icon--${kind.icon}`], ariaHidden: "true" }),
            el("span", {}, [tx(kind.label)]),
            arrow(),
          ]),
        );
      }
      return el("div", { className: ["gl-e"], dataGlTerm: t.id, dataArea: t.area, dataLetter: t.label[0].toUpperCase(), dataSort: t.label.toLowerCase() }, [
        el("div", { className: ["gl-e__n"] }, name),
        el("div", { className: ["gl-e__x"] }, t.body),
      ]);
    };

    // ---------- the list: one box a topic ----------
    const sections = [];
    let run = null;
    topics.forEach(({ head, terms }) => {
      if (terms.length === 1 && head.defined) {
        // a term alone: it joins the box of the terms alone before it
        if (!run) { run = el("section", { className: ["gl-sec", "gl-sec--run"] }, []); sections.push(run); }
        run.children.push(entry(head));
        return;
      }
      run = null;
      const n = terms.filter((t) => t.defined).length;
      let name;
      if (head.defined) {
        name = el("span", { className: ["gl-sec__k"] }, [tx(head.label)]);
      } else {
        // a name only: the heading is the band, and it keeps its link
        const link = head.node.children.find((c) => isEl(c, "a"));
        if (link) link.children.push(arrow());
        name = head.node;
      }
      sections.push(
        el("section", { className: ["gl-sec"], dataTopic: head.id }, [
          el("div", { className: ["gl-sec__h"] }, [name, el("span", { className: ["gl-sec__c"] }, [tx(plural(n))])]),
          ...terms.filter((t) => t.defined).map(entry),
        ]),
      );
    });

    // ---------- the top: the data model, as one linked card ----------
    const top = [];
    if (dataModel) {
      const find = (node) => (isEl(node, "a") ? node : (node.children || []).map(find).find(Boolean));
      const link = dataModel.body.map(find).find(Boolean);
      if (link && link.properties && link.properties.href) {
        dataModel.node.children = [el("a", { className: ["gl-band__a"], href: link.properties.href }, [tx(dataModel.label)])];
      }
      top.push(
        el("div", { className: ["gl-band"] }, [
          el("span", { className: ["gl-band__ic"], ariaHidden: "true" }, [
            icon("gl-ic", [
              el("rect", { x: "3", y: "3", width: "7", height: "7", rx: "1.5" }),
              el("rect", { x: "14", y: "14", width: "7", height: "7", rx: "1.5" }),
              el("path", { d: "M6.5 10v4.5a3 3 0 0 0 3 3H14" }),
            ]),
          ]),
          el("div", { className: ["gl-band__b"] }, [dataModel.node, ...dataModel.body]),
        ]),
      );
    }

    // ---------- the tools: the filter box, the count, the order, the products ----------
    const total = defined.length;
    const per = (area) => defined.filter((t) => t.area === area).length;
    const press = (label, properties, more) => el("button", { type: "button", ariaPressed: "false", ...properties }, [tx(label), ...(more || [])]);
    const tools = [
      el("div", { className: ["gl-bar0"], ariaHidden: "true" }), // where the box rests: the script reads it to know the box is stuck
      el("div", { className: ["gl-bar"] }, [
        el("label", { className: ["ia-table__filter", "gl-filter"] }, [
          el("svg", { viewBox: "0 0 24 24", ariaHidden: "true" }, [el("circle", { cx: "11", cy: "11", r: "6.5" }), el("path", { d: "m16 16 4.5 4.5" })]),
          el("input", { type: "search", placeholder: `Filter ${total} terms`, ariaLabel: `Filter the ${total} terms`, autoComplete: "off", spellCheck: "false" }),
          el("kbd", { className: ["gl-key"], ariaHidden: "true" }, [tx("/")]),
        ]),
        el("span", { className: ["ia-table__count", "gl-count"], ariaLive: "polite" }, [tx(plural(total))]),
        el("div", { className: ["gl-switch"], role: "group", ariaLabel: "Order" }, [
          press("By topic", { dataGlOrder: "topic", ariaPressed: "true" }),
          press("A to Z", { dataGlOrder: "az" }),
        ]),
      ]),
      el("div", { className: ["gl-chips"], role: "group", ariaLabel: "Product" }, [
        press("All", { dataGlArea: "", ariaPressed: "true" }),
        ...AREAS.filter(([area]) => per(area)).map(([area, label]) => press(label, { dataGlArea: area }, [el("i", {}, [tx(String(per(area)))])])),
      ]),
    ];

    tree.children = [
      ...esm,
      ...lead,
      el("div", { className: ["gl"], dataOrder: "topic" }, [
        ...top,
        ...tools,
        el("div", { className: ["gl-list"] }, sections),
        el("p", { className: ["gl-none"], hidden: true, role: "status" }, []),
      ]),
    ];
  };
}, { kindOf, titleOf });
