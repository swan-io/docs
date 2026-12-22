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
// type, so a topic name is read once and its three types sit beside it.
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
      if (!row.cells[ti]) row.cells[ti] = { to: g.to, ...scopeOf(it, floor) };
    });
  });
  return {
    types: types.map((t) => ({ label: t.label, to: t.to })),
    rows: Array.from(rows.values()),
  };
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
