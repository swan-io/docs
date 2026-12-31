import { asBlocks, asInline, attr, link, paragraph, stringAttr, strong, text, title } from "../mdast.mjs";
import { section, sections } from "./shapes.mjs";

// DOC-1883: the blocks of How Swan works (src/components/HowSwanWorks).

// A row -> "**Title**: line", its title a link when it has a page.
const row = (node, k) => {
  const to = stringAttr(node, "to");
  const name = [text(attr(node, "title"))];
  const body = k.body(node);
  return asInline([to ? link(to, name) : strong(name), ...(body.length ? [text(": "), ...body] : [])]);
};
// A group of rows -> its title, if any, then the rows as a list, then `after`.
const AUDIENCE = { ops: "Operations", dev: "Developers" };
const group = (rowName, after = () => []) => (node, k) => {
  const name = [AUDIENCE[stringAttr(node, "audience")], stringAttr(node, "title")].filter(Boolean).join(": ");
  return asBlocks([...(name ? [title(name)] : []), k.rows(node, [rowName]), ...after()]);
};

export default {
  Parties: group("Party"),
  Party: row,
  UserConsent: section,
  Surfaces: sections("SurfaceGroup"),
  SurfaceGroup: group("Surface"),
  Surface: row,
  // The lock between the two environments is a drawing: the mirror says it.
  Environments: group("Environment", () => [paragraph([text("Nothing transfers between Sandbox and Live.")])]),
  Environment: row,
  NextDoors: sections("NextDoor"),
  NextDoor: group("NextLink"),
  NextLink: row,
};
