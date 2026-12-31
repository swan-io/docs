import { asBlocks, asInline, attr, link, strong, text, title } from "../mdast.mjs";

// The renderers several blocks share. A renderer takes the element and the kit
// of ../mdToMarkdown.mjs (kitFor), and returns { inline, blocks }.

// A wrapper that only lays its children out -> its children as they are.
export const unwrap = (node, k) => asBlocks(k.flow(node));
// A titled part -> "**Title**", then its content.
export const section = (node, k) => asBlocks([title(attr(node, "title")), ...k.flow(node)]);
// A group of such parts -> one after the other.
export const sections = (...names) => (node, k) => asBlocks(k.find(node, names).flatMap((part) => k.render(part).blocks));
// A group of rows -> the rows as a list.
export const rows = (names, opts) => (node, k) => asBlocks([k.rows(node, names, opts)]);
// The same under its title, when it has one.
export const titledRows = (...names) => (node, k) =>
  asBlocks([...(attr(node, "title") ? [title(attr(node, "title"))] : []), k.rows(node, names)]);

// A row that is a door: "[Title](to): line".
export const door = (node, k) => asInline([link(attr(node, "to"), [text(attr(node, "title"))]), text(": "), ...k.body(node)]);
// A row of a <dl>: "**Label**: value (note)". Fact in src/components/blocks/parts.jsx.
export const fact = (node, k) =>
  asInline([strong([text(attr(node, "label"))]), text(": "), ...k.body(node), ...(attr(node, "note") ? [text(` (${attr(node, "note")})`)] : [])]);
