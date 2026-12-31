import { asBlocks, asInline, attr, link, paragraph, strong, text } from "../mdast.mjs";
import { door, fact, rows, section, sections } from "./shapes.mjs";

// DOC-1883: the blocks of License and regulatory status (src/components/LicenseStatus).
export default {
  PartDoors: rows(["PartDoor"]),
  PartDoor: door,
  // The card -> "**Title**: by", then its facts as a list.
  LicenseCard: (node, k) =>
    asBlocks([...(attr(node, "title") ? [paragraph([strong([text(attr(node, "title"))]), text(`: ${attr(node, "by")}`)])] : []), k.rows(node, ["LicenseFact"])]),
  LicenseFact: fact,
  Roles: sections("Role"),
  Role: section,
  StatusCards: rows(["StatusCard"]),
  StatusCard: (node, k) =>
    asInline([
      strong([text(attr(node, "country"))]),
      text(": You'll operate as a "),
      strong([text(attr(node, "status"))]),
      text(". "),
      ...k.body(node),
      text(" "),
      link(attr(node, "to"), [text(attr(node, "page"))]),
    ]),
};
