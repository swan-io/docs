import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { Block, GoLink, IconTile, PartyCard } from "@site/src/components/blocks/parts";
import OUTLINES from "@site/src/components/CountryCoverage/outlines.json";

// DOC-1883: the blocks of /get-started/become-a-partner/licence-regulatory-status.
// The words stay in the page; these components only draw them:
//   <PartDoors><PartDoor kind="swan | you" title to>line</PartDoor></PartDoors>
//   <LicenseCard title by>
//     <LicenseFact label note>line</LicenseFact>              the card, beside a map of the license
//   </LicenseCard>
//   <Roles><Role kind="swan | you" title>list</Role></Roles>
//   <StatusCards><StatusCard flag country status page to>line</StatusCard></StatusCards>
// The map draws the outlines of Country coverage, which were traced from
// mapchart.net: the credit stays under it. Its count is the number of outlines.
// Every block has a renderer in plugins/md-mirror/blocks/LicenseStatus.mjs; the
// styles are in src/css/ia-how.css.

// The three pairs of the page are one layout, and a fact of the license is the
// shared line of a <dl>.
export { TwoUp as PartDoors, TwoUp as Roles, TwoUp as StatusCards, Fact as LicenseFact } from "@site/src/components/blocks/parts";

// ---------- the two parts of the page ----------
export function PartDoor({ kind, title, to, children }) {
  return (
    <Link className={`ls-door hw-party--${kind}`} to={to}>
      <IconTile name={kind} />
      <span><b>{title}</b>{children}</span>
      <Icon name="arrow" />
    </Link>
  );
}

// ---------- the license ----------
const LANDS = Object.entries(OUTLINES.lands);
function LicenseMap() {
  return (
    <div className="ls-lic__m">
      <svg viewBox="500 130 1370 1450" aria-hidden="true">
        <path className="ls-other" d={OUTLINES.other} />
        {LANDS.map(([code, shape]) =>
          Array.isArray(shape)
            ? <circle key={code} className="ls-land" cx={shape[0]} cy={shape[1]} r="16" />
            : <path key={code} className="ls-land" d={shape} />
        )}
      </svg>
      <span className="ls-lic__n"><b>{LANDS.length} countries</b> one license</span>
      <small className="ls-lic__c">Map outlines: mapchart.net</small>
    </div>
  );
}
export function LicenseCard({ title, by, children }) {
  return (
    <Block grid="ls-lic">
      <LicenseMap />
      <div>
        <div className="ls-lic__h">
          <IconTile name="shield" />
          <span>{title}<small>{by}</small></span>
        </div>
        <dl>{children}</dl>
      </div>
    </Block>
  );
}

// ---------- who does what ----------
export function Role({ kind, title, children }) {
  return <PartyCard kind={kind} className="ls-role" title={title}>{children}</PartyCard>;
}

// ---------- the legal status, by country ----------
export function StatusCard({ flag, country, status, page, to, children }) {
  return (
    <div className="ls-st">
      <div className="ls-st__w"><i aria-hidden="true">{flag}</i>{country}</div>
      <small>You'll operate as a</small>
      <b>{status}</b>
      <div className="ls-st__d">{children}</div>
      <GoLink to={to}>{page}</GoLink>
    </div>
  );
}
