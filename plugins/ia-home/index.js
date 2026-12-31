const fs = require("fs");
const path = require("path");

// Data for the homepage (src/pages/index.js), exposed via setGlobalData:
// - `latestRelease`: the date of the newest changelog entry, shown in the
//   hero's Changelog pill. An entry is a file named `<yyyy-mm-dd>.mdx` under
//   `changelog/<year>/`; `coming-up.mdx` has no date and is left out.
// - `tools`: the <Shortcut> rows of docs/build/index.mdx, which the Developer
//   resources band repeats. Their words live in that page, and only there.
// Same lifecycle pattern as plugins/ia-nav. Zero new dependencies.

const TOOLS_PAGE = "docs/build/index.mdx";

function toolRows(file) {
  const rows = [...fs.readFileSync(file, "utf8").matchAll(/<Shortcut\s([^>]*)>([^<]*)<\/Shortcut>/g)].map(([, attrs, text]) => ({
    ...Object.fromEntries([...attrs.matchAll(/(\w+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
    text: text.trim(),
  }));
  if (!rows.length || rows.some((row) => !row.to || !row.icon || !row.title || !row.text))
    throw new Error(`[ia-home] ${TOOLS_PAGE}: every <Shortcut> needs to, icon, title, and a plain text line, on the homepage too`);
  return rows;
}

const ENTRY = /^(\d{4})-(\d{2})-(\d{2})\.mdx?$/;

function entries(dir) {
  const out = [];
  for (const it of fs.readdirSync(dir, { withFileTypes: true })) {
    if (it.isDirectory()) out.push(...entries(path.join(dir, it.name)));
    else if (ENTRY.test(it.name)) out.push(it.name);
  }
  return out;
}

// "2026-12-17.mdx" becomes "17 December 2026", the house date format.
function longDate(name) {
  const [, y, m, d] = name.match(ENTRY);
  return new Date(Date.UTC(+y, +m - 1, +d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

module.exports = function iaHome(context) {
  const changelog = path.join(context.siteDir, "changelog");
  const toolsPage = path.join(context.siteDir, TOOLS_PAGE);
  return {
    name: "ia-home",
    getPathsToWatch() {
      return [path.join(changelog, "**/*.{md,mdx}"), toolsPage];
    },
    async loadContent() {
      const newest = fs.existsSync(changelog) ? entries(changelog).sort().pop() : null;
      return {
        latestRelease: newest ? { date: longDate(newest), iso: newest.replace(/\.mdx?$/, "") } : null,
        tools: toolRows(toolsPage),
      };
    },
    async contentLoaded({ content, actions }) {
      actions.setGlobalData(content);
      console.log(`[ia-home] newest changelog entry: ${content.latestRelease ? content.latestRelease.date : "none found"}`);
    },
  };
};
