import fs from "node:fs";
import { asBlocks, link, list, paragraph, text } from "../mdast.mjs";

// DOC-1883: <DataModel /> -> the walk as numbered steps, then the objects as a
// list of links, each with its links in words. Both are read from the
// component's own data (src/components/DataModel), so they cannot drift.
const read = (file) => JSON.parse(fs.readFileSync(new URL(`../../../src/components/DataModel/${file}`, import.meta.url), "utf8"));
const NODES = read("nodes.json");
const STORY = read("story.json");

export default {
  DataModel: () =>
    asBlocks([
      paragraph([text("From sign-up to first payment:")]),
      list(STORY.map((s) => [text(s.text)]), { ordered: true, start: 1 }),
      paragraph([text("Objects of the Swan data model, each with the page that explains it:")]),
      list(NODES.map((n) => [link(n.to, [text(n.label)]), text(` (${n.section}): ${n.say}`)])),
    ]),
};
