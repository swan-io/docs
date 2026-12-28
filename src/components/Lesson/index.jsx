import React from "react";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import ContentTypeIcon, { LABELS as TYPE_LABELS } from "@site/src/components/ContentTypeIcon";
import AreaIcon from "@site/src/components/AreaIcon";
import { useRouteMap, resolveRoute, typeChip, failOrWarn } from "@site/src/components/rail/resolve";

// DOC-1884 — building blocks of a Developer resources lesson and of its two
// hubs. A lesson is five fixed blocks: In short, How it works, Try it,
// Recommendations, In the product docs. These components draw the three that
// are not plain Markdown:
//   <InShort>            the opening box (a short list)
//   <DoAvoid><Do/><Avoid/></DoAvoid>   the Recommendations pair
//   <TourStops><TourStop/></TourStops> the closing hand-off to product pages
// and the landing tour: <TypeLegend /> and <ProductDoors><ProductDoor/></ProductDoors>.
// The hub also holds a band of shortcuts and the card of its learning path:
//   <Shortcuts><Shortcut/></Shortcuts>   <LearningPath> ...heading, path... </LearningPath>
// Every one has a renderer in plugins/md-mirror/mdToMarkdown.mjs.

const PRODUCTS = { accounts: "Accounts", cards: "Cards", payments: "Payments", users: "Users", "get-started": "Get started", build: "Developer resources" };
const productOf = (route) => PRODUCTS[String(route).replace(/^\/+/, "").split(/[/#]/)[0]] || null;
const TYPE_MOD = { Concept: "concept", Guide: "guide", Ref: "ref" };

export function InShort({ children }) {
  return (
    <div className="ia-short">
      <span className="ia-short__k">In short</span>
      {children}
    </div>
  );
}

const CHECK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const CROSS = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export function DoAvoid({ children }) {
  return <div className="ia-da">{children}</div>;
}
export function Do({ children }) {
  return (
    <div className="ia-da__c ia-da__c--do">
      <b className="ia-da__k">{CHECK}Do</b>
      {children}
    </div>
  );
}
export function Avoid({ children }) {
  return (
    <div className="ia-da__c ia-da__c--no">
      <b className="ia-da__k">{CROSS}Avoid</b>
      {children}
    </div>
  );
}

// cols: 1 (default, a lesson's closing block) or 2 (hub doors).
export function TourStops({ cols = 1, children }) {
  return (
    <div className="ia-stops" style={{ "--ia-stops-cols": cols }}>
      {children}
    </div>
  );
}

// One stop of the tour: a product page a lesson hands the reader to. The page
// type comes from the route's folder (concepts, guides, reference) and the
// product from its first segment, so neither is authored. An unresolved route
// fails the production build, like a `related` route does.
export function TourStop({ to, title, product, children }) {
  const map = useRouteMap();
  const { pathname } = useLocation();
  const resolved = resolveRoute(map, String(to).split("#")[0]);
  if (!resolved) failOrWarn(pathname, "TourStop to", to, "does not resolve to a page");
  const type = typeChip(to);
  const area = product || productOf(to);
  const label = title || (resolved && resolved.meta && resolved.meta.title) || to;
  const kicker = [type ? TYPE_LABELS[type] : null, area].filter(Boolean).join(" · ");
  return (
    <Link to={to} className={["ia-stop", type ? `ia-stop--${TYPE_MOD[type]}` : "ia-stop--area"].join(" ")}>
      <span className="ia-stop__ic" aria-hidden="true">
        {type ? <ContentTypeIcon type={type} /> : <AreaIcon kind="product" />}
      </span>
      <span className="ia-stop__b">
        {kicker ? <span className="ia-stop__k">{kicker}</span> : null}
        <span className="ia-stop__t">{label}</span>
        {children ? <span className="ia-stop__d">{children}</span> : null}
      </span>
    </Link>
  );
}

const LEGEND = [
  ["Concept", "Concepts", "Explain how a feature works."],
  ["Guide", "Guides", "Walk through one task, step by step."],
  ["Ref", "Resources", "List values to look up."],
];

export function TypeLegend() {
  return (
    <div className="ia-tlegend">
      {LEGEND.map(([type, label, line]) => (
        <div className={`ia-tlegend__c ia-stop--${TYPE_MOD[type]}`} key={type}>
          <ContentTypeIcon type={type} />
          <span>
            <b>{label}</b>
            {line}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ProductDoors({ children }) {
  return <div className="ia-doors">{children}</div>;
}

// One product card with three doors: its concepts, guides and resources hubs.
export function ProductDoor({ to, product, children }) {
  const base = String(to).replace(/\/+$/, "");
  const name = product || productOf(base);
  const doors = [
    ["Concept", "Concepts", `${base}/concepts`],
    ["Guide", "Guides", `${base}/guides`],
    ["Ref", "Resources", `${base}/reference`],
  ];
  return (
    <div className="ia-door">
      <Link to={base} className="ia-door__h">
        <AreaIcon kind="product" />
        {name}
      </Link>
      {children ? <span className="ia-door__d">{children}</span> : null}
      <div className="ia-door__row">
        {doors.map(([type, label, route]) => (
          <Link to={route} className={`ia-door__t ia-stop--${TYPE_MOD[type]}`} key={type}>
            <ContentTypeIcon type={type} />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

const shortcutIcon = (children) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const SHORTCUT_ICONS = {
  explorer: shortcutIcon(<><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></>),
  postman: shortcutIcon(<><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></>),
  mcp: shortcutIcon(<><path d="M12 22v-5" /><path d="M9 8V2" /><path d="M15 8V2" /><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" /></>),
  events: shortcutIcon(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />),
  errors: shortcutIcon(<><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></>),
  checklist: shortcutIcon(<><path d="m3 17 2 2 4-4" /><path d="m3 7 2 2 4-4" /><path d="M13 6h8" /><path d="M13 12h8" /><path d="M13 18h8" /></>),
  page: shortcutIcon(<><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></>),
};

// A band of shortcuts: the pages a returning reader opens directly, whatever
// their place in the path. On a hub it sits between the title and the lede, so
// the lede stays next to the path it introduces. Its first child is a real
// heading (`## Tools and lookups {#shortcuts}`), so the band has an anchor and
// a line in the rail; the <Shortcut> rows follow. The outer box is the size
// container that sets the number of columns.
export function Shortcuts({ children }) {
  return (
    <div className="ia-side-box">
      <aside className="ia-side">{children}</aside>
    </div>
  );
}

// One row of the band. `icon` is a key of SHORTCUT_ICONS; the children are a
// short label fragment, with no full stop. An unresolved route fails the
// production build, like a `related` route does.
export function Shortcut({ to, title, icon, children }) {
  const map = useRouteMap();
  const { pathname } = useLocation();
  const resolved = resolveRoute(map, String(to).split("#")[0]);
  if (!resolved) failOrWarn(pathname, "Shortcut to", to, "does not resolve to a page");
  const label = title || (resolved && resolved.meta && resolved.meta.title) || to;
  return (
    <Link to={to} className="ia-side__row">
      <span className="ia-side__ic" aria-hidden="true">{SHORTCUT_ICONS[icon] || SHORTCUT_ICONS.page}</span>
      <span className="ia-side__b">
        <span className="ia-side__t">{label}</span>
        {children ? <span className="ia-side__d">{children}</span> : null}
      </span>
    </Link>
  );
}

// The card around the learning path of a landing hub: its heading
// (`## Learning path`) and its pathway fence (`"variant": "learning"`).
export function LearningPath({ children }) {
  return <div className="ia-lp">{children}</div>;
}
