import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { IconTile, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/get-help. The words stay in the page; these
// components only draw them:
//   <HelpCards><HelpCard icon title to address>description</HelpCard></HelpCards>
// `address`: the site the card opens, as text. The page also draws <GuideRows> with an
// `address` (src/components/RunOperations) and <HelpLine> (src/components/blocks).
// The renderers are in plugins/md-mirror/blocks/GetHelp.mjs, the styles in src/css/ia-how.css.

// ---------- other sites, side by side: the whole card is the link ----------
export const HelpCards = group("gh-cards");
export function HelpCard({ icon, title, to, address, children }) {
  return (
    <Link className="hw-party gh-card" to={to}>
      <IconTile name={icon} />
      <b>{title}</b>
      <span className="hw-party__d">{children}</span>
      <small className="gh-host">{address}</small>
      <Icon name="arrow" />
    </Link>
  );
}
