// Lets a long code value break at a word start.
//
// A value such as `allowBulkCreditTransfersWithoutBeneficiaryVerification` has
// no space, so on a narrow line the browser cuts it anywhere. This plugin adds
// a break point (<wbr>) inside an inline code value of more than 30 characters
// with no space: before a capital that follows a lowercase letter or a digit,
// and after a dot, an underscore, or a closing bracket when a letter follows.
// A <wbr> holds no text: the value copies, searches, and reads as before.
// (The user's pick of 30 December 2026, round 1, 8C; the look is in
// src/css/ia-inline-code.css.)
//
// Left alone: code blocks (<pre>), tables (a break point changes how wide a
// column wants to be, and the table look was picked without it), and headings.
//
// The value is written back as a literal <code> element. The theme's `code`
// component takes any child that is not plain text for a code block, so a
// Markdown value with a <wbr> in it must not go through that component.
const MORE_THAN = 30;
const WORD_START = /(?<=[a-z0-9])(?=[A-Z])|(?<=[._\]])(?=[A-Za-z])/;
const LEFT_ALONE = new Set(["pre", "table", "h1", "h2", "h3", "h4", "h5", "h6"]);

module.exports = function codeBreaks() {
  const isJsx = (node) => node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
  const nameOf = (node) => (node.type === "element" ? node.tagName : isJsx(node) ? node.name : null);

  // A literal element: MDX writes it as is, with no component in its place.
  const literal = (name, children) => ({
    type: "mdxJsxTextElement",
    name,
    attributes: [],
    children,
    data: { _mdxExplicitJsx: true },
  });

  // The pieces of a long value, or null when the value stays whole.
  const pieces = (node) => {
    const kids = node.children || [];
    if (!kids.length || !kids.every((kid) => kid.type === "text")) return null;
    const value = kids.map((kid) => kid.value).join("");
    if (value.length <= MORE_THAN || /\s/.test(value)) return null;
    const list = value.split(WORD_START);
    return list.length > 1 ? list : null;
  };

  const withBreaks = (node) => {
    const list = pieces(node);
    if (!list) return node;
    const children = [];
    list.forEach((value, i) => {
      if (i) children.push(literal("wbr", []));
      children.push({ type: "text", value });
    });
    // a <code> written in MDX is literal already
    if (isJsx(node)) {
      node.children = children;
      return node;
    }
    // a Markdown value carries no attribute; one that does is left as it is
    if (node.properties && Object.keys(node.properties).length) return node;
    return { ...literal("code", children), position: node.position };
  };

  const walk = (node) => {
    if (!Array.isArray(node.children)) return;
    node.children = node.children.map((child) => {
      const name = nameOf(child);
      if (LEFT_ALONE.has(name)) return child;
      if (name === "code") return withBreaks(child);
      walk(child);
      return child;
    });
  };

  return (tree) => walk(tree);
};
