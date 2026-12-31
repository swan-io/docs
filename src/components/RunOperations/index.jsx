import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { IconTile, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/partner-operations. The words stay in the
// page; these components only draw them:
//   <GuideRows><GuideRow icon title to urgent address>description</GuideRow></GuideRows>
// `urgent`: in red, for what can't wait. `address`: the site the row opens, as text,
// for a row that leaves the docs (Get help). The page also draws <HelpLine>, a block of
// src/components/blocks. The renderers are in plugins/md-mirror/blocks/RunOperations.mjs.
// The styles are in src/css/ia-how.css: a row looks like a <Situation> of Protections.

// ---------- the guides of a section, one line each: the whole line is the link ----------
export const GuideRows = group("pr-list ro-list");
export function GuideRow({ icon, title, to, urgent, address, children }) {
  return (
    <Link className={`pr-row${urgent ? " is-urgent" : ""}`} to={to}>
      <IconTile name={icon} size="s" />
      <span className="pr-row__t">
        <b>{title}</b>
        <small>{children}</small>
      </span>
      {address && <small className="gh-host">{address}</small>}
      <Icon name="arrow" />
    </Link>
  );
}
