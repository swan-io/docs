import { asBlocks, asInline, link, paragraph, stringAttr, text, title } from "../mdast.mjs";
import { unwrap } from "./shapes.mjs";

// DOC-1884: the lesson blocks of src/components/Lesson.

// A label over the content: "In short", "Do", "Avoid".
const labelled = (label) => (node, k) => asBlocks([title(label), ...k.flow(node)]);
// A list of link rows, left out when it has no row.
const links = (row) => (node, k) => {
  const rows = k.rows(node, [row]);
  return asBlocks(rows.children.length ? [rows] : []);
};
// The page type, read from the route's folder.
const typeOf = (to) =>
  /\/concepts(\/|$|#)/.test(to) ? "Concept" : /\/guides(\/|$|#)/.test(to) ? "Guide" : /\/reference(\/|$|#)/.test(to) ? "Resource" : null;
const line = (body) => (body.length ? [text(": "), ...body] : []);

export default {
  // <InShort>list</InShort> -> "In short" label, then the content.
  InShort: labelled("In short"),
  // <DoAvoid><Do>..</Do><Avoid>..</Avoid></DoAvoid> -> "Do" and "Avoid" labels over their lists.
  DoAvoid: unwrap,
  Do: labelled("Do"),
  Avoid: labelled("Avoid"),

  // <TourStops><TourStop to title>why</TourStop></TourStops> -> a list of links,
  // each tagged with its page type.
  TourStops: links("TourStop"),
  TourStop: (node, k) => {
    const to = stringAttr(node, "to") ?? "";
    const type = typeOf(to);
    return asInline([link(to, [text(stringAttr(node, "title") ?? to)]), ...(type ? [text(` (${type})`)] : []), ...line(k.body(node))]);
  },

  // <ProductDoor to="/accounts">line</ProductDoor> -> the product link, its
  // line, then its three section hubs.
  ProductDoors: links("ProductDoor"),
  ProductDoor: (node, k) => {
    const to = (stringAttr(node, "to") ?? "").replace(/\/+$/, "");
    const product = stringAttr(node, "product") ?? to.replace(/^\//, "").replace(/^./, (c) => c.toUpperCase());
    return asInline([
      link(to, [text(product)]),
      ...line(k.body(node)),
      text(" "),
      link(`${to}/concepts`, [text("Concepts")]),
      text(", "),
      link(`${to}/guides`, [text("Guides")]),
      text(", "),
      link(`${to}/reference`, [text("Resources")]),
      text("."),
    ]);
  },

  // <LearningPath>heading, path</LearningPath> -> its children as they are.
  LearningPath: unwrap,
  // <Shortcuts>heading <Shortcut to title>line</Shortcut></Shortcuts> -> the
  // heading, then the rows as a list of links.
  Shortcuts: (node, k) => asBlocks([...k.flow(k.rest(node, ["Shortcut"])), ...links("Shortcut")(node, k).blocks]),
  Shortcut: (node, k) => {
    const to = stringAttr(node, "to") ?? "";
    return asInline([link(to, [text(stringAttr(node, "title") ?? to)]), ...line(k.body(node))]);
  },

  TypeLegend: () =>
    asBlocks([paragraph([text("Page types: concepts explain how a feature works; guides walk through one task, step by step; resources list values to look up.")])]),
};
