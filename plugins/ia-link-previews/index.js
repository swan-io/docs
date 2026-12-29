// Link previews for the doc pages (src/clientModules/docsFeel.js): the title,
// the type, and the first sentence of every doc page, keyed by route. The data
// comes from the docs plugin itself (allContentLoaded), so a preview says what
// the page's own <title> and meta description say. It is written as one JSON
// file that the browser loads only when the pointer first rests on a link, so
// no page pays for it. Zero new dependencies.

const MAX = 220; // characters kept of a description; the card shows three lines

function normalizeRoute(route) {
  let r = String(route || "").split("#")[0];
  if (r.length > 1) r = r.replace(/\/+$/, "");
  return r;
}

// Same rule as typeChip in src/components/rail/resolve.js.
function kind(route) {
  if (route.includes("/concepts/") || route.endsWith("/concepts")) return "Concept";
  if (route.includes("/guides/") || route.endsWith("/guides")) return "Guide";
  if (route.includes("/reference/") || route.endsWith("/reference")) return "Resource";
  return "";
}

function clean(text) {
  return String(text || "")
    .replace(/\s*\{#[\w-]+\}\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function lede(description, title) {
  const d = clean(description);
  if (!d || d === title) return "";
  if (d.length <= MAX) return d;
  const cut = d.slice(0, MAX);
  const stop = cut.lastIndexOf(". ");
  return stop > 60 ? cut.slice(0, stop + 1) : cut.replace(/\s+\S*$/, "") + "...";
}

module.exports = function iaLinkPreviews() {
  return {
    name: "ia-link-previews",
    async allContentLoaded({ allContent, actions }) {
      const docs = allContent["docusaurus-plugin-content-docs"];
      const versions = (docs && docs.default && docs.default.loadedVersions) || [];
      const map = {};
      for (const version of versions) {
        for (const doc of version.docs || []) {
          const route = normalizeRoute(doc.permalink);
          const title = clean(doc.title);
          if (!route || !title) continue;
          map[route] = { t: title, d: lede(doc.description, title), k: kind(route) };
        }
      }
      await actions.createData("previews.json", JSON.stringify(map));
      console.log(`[ia-link-previews] ${Object.keys(map).length} pages summarized`);
    },
  };
};
