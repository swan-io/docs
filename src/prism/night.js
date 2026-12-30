// "Night": the code theme of the dark site (DOC-1834, the user's pick of 30 December 2026).
// docusaurus.config.js hands it to prism.darkTheme; the light site keeps Palenight.
//
// Written for the dark page: violet keywords, mint strings, sky functions, gold types, peach numbers,
// grey punctuation. Every colour is 4.5:1 or more on the block (comments 5.6:1, the lowest).
// The background is repeated as --cd-bg in src/css/ia-dark.css: keep the two in step.
const INK = "#e4e3ec";

module.exports = {
  plain: { color: INK, backgroundColor: "#040406" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "#858397", fontStyle: "italic" } },
    { types: ["punctuation", "operator"], style: { color: "#9896a7" } },
    { types: ["keyword", "tag", "selector", "atrule", "important"], style: { color: "#bca5fb" } },
    { types: ["string", "char", "attr-value", "inserted", "regex"], style: { color: "#80e2b9" } },
    { types: ["number", "boolean", "constant", "variable", "symbol"], style: { color: "#fcb17e" } },
    { types: ["function", "builtin"], style: { color: "#78c7fd" } },
    { types: ["class-name", "namespace"], style: { color: "#f0d17d" } },
    { types: ["attr-name", "property"], style: { color: "#ccc5e8" } },
    { types: ["deleted"], style: { color: "#fb8083" } },
    { types: ["url"], style: { color: "#78c7fd", textDecorationLine: "underline" } },
    { types: ["bold"], style: { fontWeight: "bold" } },
    { types: ["italic"], style: { fontStyle: "italic" } },
  ],
};
