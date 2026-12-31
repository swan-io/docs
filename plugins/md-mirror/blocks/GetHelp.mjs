import { door, rows } from "./shapes.mjs";

// DOC-1883: the blocks of Get help (src/components/GetHelp). The link holds the
// address of the site already, so `address` is left out.
export default {
  HelpCards: rows(["HelpCard"]),
  HelpCard: door,
};
