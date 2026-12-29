const fs = require("fs");
const path = require("path");

// Data for the homepage (src/pages/index.js), exposed via setGlobalData.
// Today it holds one thing: the date of the newest changelog entry, shown in
// the hero's Changelog pill. An entry is a file named `<yyyy-mm-dd>.mdx`
// under `changelog/<year>/`; `coming-up.mdx` has no date and is left out.
// Same lifecycle pattern as plugins/ia-nav. Zero new dependencies.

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
  return {
    name: "ia-home",
    getPathsToWatch() {
      return [path.join(changelog, "**/*.{md,mdx}")];
    },
    async loadContent() {
      const newest = fs.existsSync(changelog) ? entries(changelog).sort().pop() : null;
      return { latestRelease: newest ? { date: longDate(newest), iso: newest.replace(/\.mdx?$/, "") } : null };
    },
    async contentLoaded({ content, actions }) {
      actions.setGlobalData(content);
      console.log(`[ia-home] newest changelog entry: ${content.latestRelease ? content.latestRelease.date : "none found"}`);
    },
  };
};
