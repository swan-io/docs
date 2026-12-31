import { asBlocks, asInline, attr, link, strong, text, title } from "../mdast.mjs";
import { door, rows, section, sections } from "./shapes.mjs";

// "**Name**: text"
const named = (node, k) => asInline([strong([text(attr(node, "title"))]), text(": "), ...k.body(node)]);

// DOC-1883: the blocks of Navigate your Dashboard (src/components/NavigateDashboard).
export default {
  DashboardSections: rows(["DashboardSection"]),
  // The toggle has no part of the page to open.
  DashboardSection: (node, k) => (attr(node, "to") ? door : named)(node, k),
  RoleCards: sections("RoleCard"),
  RoleCard: section,
  SettingOwners: sections("SettingOwner"),
  SettingOwner: (node, k) => asBlocks([title(attr(node, "title")), k.rows(node, ["Setting"])]),
  Setting: named,
  ActionPaths: rows(["ActionPath"]),
  ActionPath: (node, k) => {
    const action = text(attr(node, "action"));
    return asInline([attr(node, "to") ? link(attr(node, "to"), [action]) : action, text(": "), ...k.body(node)]);
  },
  SupportLists: sections("SupportList"),
  SupportList: section,
};
