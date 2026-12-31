import { toString as mdToString } from "mdast-util-to-string";
import { asBlocks, emphasis, heading, html, link, paragraph, stringAttr, strong, text } from "../mdast.mjs";

// The components every page can write that are not drawn blocks: the theme's
// tabs and links, and the site's own Term and TableTip.

// Net-new mockup components, not built yet. Emit a visible marker and never
// leak JSX or crash if one appears. Slot real rules in here later.
const MOCKUPS = ["AudienceMetaBox", "LearningPathColumns", "PathPickerCards", "ConceptsGrid", "RelatedProductsGrid", "TypedRelTag"];

const tabItem = (node, k) => [
  heading(2, [text(stringAttr(node, "label") ?? stringAttr(node, "value") ?? "")]),
  ...k.blocks(node.children),
];

export default {
  // <TableTip>inner</TableTip> -> "Tip: inner" (bold label). Inside a table
  // cell it stays inline behind a <br><br> separator (a block would break the
  // GFM row); elsewhere it becomes its own paragraph.
  TableTip: (node, k) => {
    const r = k.inline(node.children);
    const labeled = [strong([text("Tip:")]), text(" "), ...r.nodes];
    if (k.ctx.inTableCell) return { inline: [html("<br><br>"), ...labeled], blocks: r.blocks };
    return { inline: [], blocks: [paragraph(labeled), ...r.blocks] };
  },

  // <Term>inner</Term> -> inner text, tooltip dropped.
  Term: (node, k) => {
    const r = k.inline(node.children);
    return { inline: r.nodes, blocks: r.blocks };
  },

  // <Link to="X">children</Link> -> [children](X).
  Link: (node, k) => {
    const to = stringAttr(node, "to") ?? stringAttr(node, "href") ?? "";
    const r = k.inline(node.children);
    const label = r.nodes.length ? r.nodes : [text(mdToString(node) || to)];
    return { inline: [link(to, label)], blocks: r.blocks };
  },

  // <Tabs><TabItem label="X">...</TabItem></Tabs> -> ## X sections, preceded by
  // a lead-in so an AI reader sees the sections as alternatives, not sequential
  // content. The lead-in is an emphasis paragraph, not a heading, so it stays
  // out of the page's heading outline/TOC. Only emitted for 2+ tabs: a single
  // tab isn't a choice. groupId/value are intentionally dropped (out of scope).
  Tabs: (node, k) => {
    const blocks = [];
    // Count TabItems via descendants so the lead-in fires whether MDX parsed
    // them as flow children (block-separated, the common case) or inline
    // elements (tight, no blank lines between them).
    const tabCount = k.find(node, ["TabItem"]).length;
    if (tabCount >= 2) blocks.push(paragraph([emphasis([text(`Choose one of the following ${tabCount} options:`)])]));
    for (const child of node.children ?? []) {
      if (child.type === "mdxJsxFlowElement" && child.name === "TabItem") blocks.push(...tabItem(child, k));
      else blocks.push(...k.block(child));
    }
    return asBlocks(blocks);
  },
  TabItem: (node, k) => asBlocks(tabItem(node, k)),

  ...Object.fromEntries(MOCKUPS.map((name) => [name, () => asBlocks([html(`<!-- TODO: render ${name} -->`)])])),
};
