// What the transform (./mdToMarkdown.mjs) and the block renderers (./blocks/)
// share: the mdast node builders, the readers of a JSX element's attributes,
// and the two shapes a renderer returns.

export const text = (value) => ({ type: "text", value });
export const strong = (children) => ({ type: "strong", children });
export const emphasis = (children) => ({ type: "emphasis", children });
export const inlineCode = (value) => ({ type: "inlineCode", value });
export const paragraph = (children) => ({ type: "paragraph", children });
export const heading = (depth, children) => ({ type: "heading", depth, children });
export const blockquote = (children) => ({ type: "blockquote", children });
export const html = (value) => ({ type: "html", value });
export const code = (lang, value) => ({ type: "code", lang, value });
export const link = (url, children) => ({ type: "link", url, children });
export const image = (url, alt) => ({ type: "image", url, alt: alt || "" });
export const brk = () => ({ type: "break" });
// A tight list of one-paragraph items: each item is an array of inline nodes.
export const list = (items, { ordered = false, start } = {}) => ({
  type: "list",
  ordered,
  ...(start === undefined ? {} : { start }),
  spread: false,
  children: items.map((children) => ({ type: "listItem", spread: false, children: [paragraph(children)] })),
});
// "**Title**" as a paragraph of its own.
export const title = (value) => paragraph([strong([text(value)])]);

// Raw expression source of an attribute, e.g. the `require(...)` in src={...}.
export function exprAttr(node, name) {
  for (const a of node.attributes ?? []) {
    if (a.type === "mdxJsxAttribute" && a.name === name && a.value && typeof a.value === "object")
      return a.value.value;
  }
  return undefined;
}

// Only a literal string attribute value (not an expression, not a boolean).
export function stringAttr(node, name) {
  for (const a of node.attributes ?? []) {
    if (a.type === "mdxJsxAttribute" && a.name === name && typeof a.value === "string")
      return a.value;
  }
  return undefined;
}
// The same, as "" when the attribute is absent.
export const attr = (node, name) => stringAttr(node, name) ?? "";

// A renderer returns { inline, blocks }: an inline-natural component fills
// `inline`, a block-natural one fills `blocks`.
export const asInline = (inline) => ({ inline, blocks: [] });
export const asBlocks = (blocks) => ({ inline: [], blocks });
