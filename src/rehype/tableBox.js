// Puts every table in a box: <div class="ia-table"><table>…</table></div>.
//
// The default table is `display: block`, so it scrolls by itself but cannot be
// framed, rounded, or sized to its content. With the box, the box scrolls and
// the table is a real table again (src/css/ia-tables.css). The script in
// src/clientModules/tables.js then marks each box: it fits, or it holds more
// to one side.
//
// A long table (FILTER_FROM body rows or more) also gets a filter box as the
// first line of its card: the reader types, and the script keeps the rows that
// match. The rows are counted here, at build time, so the page does not move
// when the script starts. The header is a <thead>, or a first row made of <th>
// cells only (tables written in HTML). Left out: a table with no header, and a
// table with cells merged down its rows (hiding a row would break them).
//
// Covers both kinds of table: a Markdown table (a hast element) and a raw
// <table> written in MDX (a JSX node, which a `table` entry in MDXComponents
// would not catch). No page is edited.
const FILTER_FROM = 15;

module.exports = function tableBox() {
  const isJsx = (node) => node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
  const nameOf = (node) => (node.type === "element" ? node.tagName : isJsx(node) ? node.name : null);
  const isTable = (node) => nameOf(node) === "table";

  const mergedDown = (node) =>
    node.type === "element"
      ? Boolean(node.properties && node.properties.rowSpan != null)
      : (node.attributes || []).some((a) => a.type === "mdxJsxAttribute" && /^rowspan$/i.test(a.name));

  // What the filter needs to know about a table.
  const read = (table) => {
    const facts = { rows: 0, head: false, merged: false };
    const bodyRows = [];
    const visit = (node, inHead) => {
      const name = nameOf(node);
      if (name === "thead") facts.head = true;
      if (name === "tr" && !inHead) bodyRows.push(node);
      if ((name === "td" || name === "th") && mergedDown(node)) facts.merged = true;
      (node.children || []).forEach((child) => visit(child, inHead || name === "thead"));
    };
    visit(table, false);
    facts.rows = bodyRows.length;
    if (!facts.head && bodyRows.length) {
      // no <thead>: a first row of <th> cells only is the header
      const cells = (bodyRows[0].children || []).map(nameOf).filter(Boolean);
      if (cells.length && cells.every((name) => name === "th")) {
        facts.head = true;
        facts.rows -= 1;
      }
    }
    return facts;
  };

  const el = (tagName, properties, children) => ({ type: "element", tagName, properties, children: children || [] });
  const text = (value) => ({ type: "text", value });

  const tools = (rows) =>
    el("div", { className: ["ia-table__tools"] }, [
      el("label", { className: ["ia-table__filter"] }, [
        el("svg", { viewBox: "0 0 24 24", ariaHidden: "true" }, [
          el("circle", { cx: "11", cy: "11", r: "6.5" }),
          el("path", { d: "m16 16 4.5 4.5" }),
        ]),
        el("input", {
          type: "search",
          placeholder: `Filter ${rows} rows`,
          ariaLabel: `Filter the ${rows} rows of this table`,
          autoComplete: "off",
          spellCheck: "false",
        }),
      ]),
      el("span", { className: ["ia-table__count"], ariaLive: "polite" }, [text(`${rows} rows`)]),
    ]);

  const box = (table) => {
    const facts = read(table);
    const filter = facts.rows >= FILTER_FROM && facts.head && !facts.merged;
    return el("div", { className: ["ia-table"] }, filter ? [tools(facts.rows), table] : [table]);
  };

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
