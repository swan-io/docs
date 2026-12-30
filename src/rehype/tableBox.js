// Puts every table in a box: <div class="ia-table"><table>…</table></div>.
//
// The default table is `display: block`, so it scrolls by itself but cannot be
// framed, rounded, or sized to its content. With the box, the box scrolls and
// the table is a real table again (src/css/ia-tables.css). The script in
// src/clientModules/tables.js then marks each box: it fits, or it holds more
// to one side.
//
// Covers both kinds of table: a Markdown table (a hast element) and a raw
// <table> written in MDX (a JSX node, which a `table` entry in MDXComponents
// would not catch). No page is edited.
module.exports = function tableBox() {
  const isTable = (node) =>
    (node.type === "element" && node.tagName === "table") ||
    ((node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") && node.name === "table");

  const box = (table) => ({
    type: "element",
    tagName: "div",
    properties: { className: ["ia-table"] },
    children: [table],
  });

  const walk = (node) => {
    if (!Array.isArray(node.children)) return;
    node.children = node.children.map((child) => {
      // A table is boxed once; what sits inside it is left alone.
      if (isTable(child)) return box(child);
      walk(child);
      return child;
    });
  };

  return (tree) => walk(tree);
};
