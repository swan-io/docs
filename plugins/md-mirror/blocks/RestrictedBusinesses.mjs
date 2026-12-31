import { asBlocks, asInline, paragraph, stringAttr, strong, text } from "../mdast.mjs";
import { unwrap } from "./shapes.mjs";

// DOC-1883: the blocks of Restricted businesses (src/components/RestrictedBusinesses).
// A legal text: the wrappers go, every word stays.

// The notes of a box -> one paragraph each.
const notes = (node, k) => asBlocks(k.find(node, ["Note"]).map((note) => paragraph(k.render(note).inline)));

export default {
  ReadingNotes: notes,
  NoteCards: notes,
  Note: (node, k) => {
    const name = stringAttr(node, "title");
    return asInline([...(name ? [strong([text(name)]), text(": ")] : []), ...k.body(node)]);
  },
  RestrictedActivities: unwrap,
  ActivityGroup: unwrap,
  ActivityCategory: unwrap,
};
