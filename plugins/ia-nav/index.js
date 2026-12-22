const sidebars = require("../../sidebars.ia.js");

// Derive the top-nav dropdown tree from sidebars.ia.js — the single source of
// truth — so the nav never needs a second hand-maintained index. Mirrors the
// sidebar's type-first shape (Concepts / Guides / Resources → domains → pages).
// Exposed via setGlobalData and consumed by src/components/SectionDropdown.js.
// Same lifecycle pattern as plugins/ia-rail-meta. Zero new dependencies.

function idToRoute(id) {
  let r = "/" + String(id);
  r = r.replace(/\/index$/, "");
  return r.length > 1 ? r.replace(/\/+$/, "") : r;
}

function firstDocRoute(node) {
  for (const it of node.items || []) {
    if (it.type === "doc") return idToRoute(it.id);
    if (it.type === "category") {
      const r = firstDocRoute(it);
      if (r) return r;
    }
  }
  return null;
}

function deriveItem(it) {
  if (it.type === "doc") return { label: it.label, to: idToRoute(it.id) };
  if (it.type === "category") {
    const hub = !!(it.link && it.link.id);
    return {
      label: it.label,
      to: hub ? idToRoute(it.link.id) : firstDocRoute(it),
      hub,
      ...(it.customProps && it.customProps.iaDesc ? { desc: it.customProps.iaDesc } : {}),
      children: (it.items || []).map(deriveItem).filter(Boolean),
    };
  }
  return null; // html separators etc.
}

function deriveSidebar(sb) {
  const overview = sb.find((x) => x.type === "doc");
  const root = overview ? idToRoute(overview.id) : null;
  // Top-level categories are the content-type groups (Concepts/Guides/Resources,
  // or the six chapters of Developer resources).
  const groups = sb
    .filter((x) => x.type === "category")
    .map(deriveItem)
    .filter(Boolean);
  // Every top-level entry after the overview, in sidebar order, pages
  // included. A sidebar that is a path and not a type split (Get started)
  // has pages between its categories; its phone section lists them all.
  const top = sb
    .filter((x) => x !== overview)
    .map(deriveItem)
    .filter((x) => x && x.label && x.to);
  return { root, groups, top };
}

// ---------------------------------------------------------------------------
// Product panel of the top nav (DOC-1834): each topic once, one cell per
// content type. The same sidebar tree, keyed by group label first, then by
// type, so a topic name is read once. The panel lists the topics; pointing
// at one opens a sub-panel with the cell of each type: what the type is for,
// then the pages of the group (`links`).
// ---------------------------------------------------------------------------

// A group whose label differs between types but covers the same topic takes
// the name its concept carries, so the two share one row. Keyed by product
// root, then by the sidebar label. A label that no longer exists is ignored:
// the group then keeps a row of its own.
const TOPIC_ALIAS = {
  "/cards": {
    Virtual: "Virtual cards",
    Physical: "Physical cards",
    Digital: "Digital cards",
    Products: "Card products",
    Design: "Card design",
  },
  "/payments": { "Payment cards": "Card payments" },
};

const TYPE_SEGMENTS = ["concepts", "guides", "reference"];
const isTypeRoute = (root, to) =>
  TYPE_SEGMENTS.some((s) => to === `${root}/${s}` || String(to).startsWith(`${root}/${s}/`));

function allRoutes(it, out) {
  if (it.type === "doc") out.push(idToRoute(it.id));
  else if (it.type === "category") {
    if (it.link && it.link.id) out.push(idToRoute(it.link.id));
    (it.items || []).forEach((c) => allRoutes(c, out));
  }
  return out;
}

// Where a group "is": the folder every page of the group shares (`at`), or,
// when the pages share no folder deeper than the type itself, the list of
// their routes (`ats`). The panel uses it to mark the current group.
function scopeOf(it, floor) {
  const routes = [...new Set(allRoutes(it, []))];
  if (!routes.length) return {};
  const segs = routes.map((r) => r.split("/"));
  let n = 0;
  while (segs.every((s) => s.length > n && s[n] === segs[0][n])) n++;
  return n > floor ? { at: segs[0].slice(0, n).join("/") } : { ats: routes };
}

function deriveTopics(sb, root) {
  const cats = sb.filter((x) => x.type === "category");
  const types = cats.map(deriveItem).filter(Boolean);
  // Only the product sidebars are type-first.
  if (!types.length || !types.every((t) => t.to && isTypeRoute(root, t.to))) return null;
  const alias = TOPIC_ALIAS[root] || {};
  const rows = new Map();
  cats.forEach((cat, ti) => {
    const floor = types[ti].to.split("/").length;
    (cat.items || []).forEach((it) => {
      const g = deriveItem(it);
      if (!g || !g.to) return;
      const label = alias[g.label] || g.label;
      if (!rows.has(label)) rows.set(label, { label, cells: types.map(() => null) });
      const row = rows.get(label);
      // Two groups of one type under one name: the first keeps the cell.
      if (row.cells[ti]) return;
      // `page`: the entry is one page, not a group. `hub`: the group has a
      // landing page of its own, and `to` is that page. `links`: the pages
      // of the group, one level deep (a page stands as its own single link).
      const page = it.type === "doc";
      const links = page
        ? [{ label: g.label, to: g.to }]
        : (g.children || []).filter((c) => c.to).map((c) => ({ label: c.label, to: c.to }));
      row.cells[ti] = { to: g.to, ...(page ? { page } : { hub: !!g.hub }), links, ...scopeOf(it, floor) };
    });
  });
  return {
    types: types.map((t) => ({ label: t.label, to: t.to })),
    rows: gatherLoneResources(Array.from(rows.values()), types, root),
  };
}

// Resource pages that belong to no topic (a lookup table on its own) would
// each take a row of the list. From two up, they share one row, last in the
// list, and its sub-panel lists them. One such page keeps its own row.
const LONE_RESOURCES_LABEL = "Other resources";
function gatherLoneResources(rows, types, root) {
  const ri = types.findIndex((t) => t.to === `${root}/reference`);
  if (ri < 0) return rows;
  const lone = (r) => !!r.cells[ri] && !!r.cells[ri].page && r.cells.filter(Boolean).length === 1;
  const pages = rows.filter(lone);
  if (pages.length < 2) return rows;
  const links = pages.map((r) => r.cells[ri].links[0]);
  const cell = { to: types[ri].to, gathered: true, links, ats: links.map((l) => l.to) };
  return rows
    .filter((r) => !lone(r))
    .concat([{ label: LONE_RESOURCES_LABEL, cells: types.map((t, i) => (i === ri ? cell : null)) }]);
}

module.exports = function iaNav() {
  return {
    name: "ia-nav",
    async loadContent() {
      const nav = {};
      const topics = {};
      const tops = {};
      for (const sb of Object.values(sidebars)) {
        if (!Array.isArray(sb)) continue;
        const { root, groups, top } = deriveSidebar(sb);
        if (!root || !groups.length) continue;
        nav[root] = groups;
        tops[root] = top;
        const t = deriveTopics(sb, root);
        if (t) topics[root] = t;
      }
      return { nav, topics, tops };
    },
    async contentLoaded({ content, actions }) {
      actions.setGlobalData({ nav: content.nav, topics: content.topics, tops: content.tops });
      console.log(
        `[ia-nav] ${Object.keys(content.nav).length} product nav trees derived, ` +
          `${Object.values(content.topics).reduce((a, t) => a + t.rows.length, 0)} topic rows`
      );
    },
  };
};
