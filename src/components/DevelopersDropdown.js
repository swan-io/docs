import React from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import { usePluginData } from "@docusaurus/useGlobalData";
import { MobileLink, MobileSection, norm, under, useNavPanel } from "@site/src/components/topnav";

// "Developer resources" right-cluster dropdown (DOC-1814, reshaped by
// DOC-1884). Two columns: the chapters of the Developer resources path, each
// with its one-line description (both derived from sidebars.ia.js through the
// ia-nav plugin), and the live tools set in docusaurus.config.js.
// Opening, closing, and the phone section come from the shared top nav code
// (src/components/topnav, DOC-1834).

const isExternal = (u) => /^https?:\/\//.test(u || "");
const linkProps = (n) => {
  const href = n.href || (isExternal(n.to) ? n.to : null);
  if (href) {
    return { href, ...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {}) };
  }
  return { to: n.to };
};

const svg = (children) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

// pre-picked icons, one per resource / doc group
const ICONS = {
  apiref: svg(<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>),
  explorer: svg(<><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></>),
  changelog: svg(<><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></>),
  preview: svg(<><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>),
  tools: svg(<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />),
  key: svg(<><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></>),
  graph: svg(<><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></>),
  flask: svg(<><path d="M9 3h6" /><path d="M10 3v6.5L4.6 18.2A1.8 1.8 0 0 0 6.1 21h11.8a1.8 1.8 0 0 0 1.5-2.8L14 9.5V3" /><path d="M7.5 14h9" /></>),
  status: svg(<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />),
  doc: svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>),
};

// map a chapter label to one of the icons above
const groupIcon = (label) => {
  const k = String(label).toLowerCase();
  if (k.includes("basics")) return "graph";
  if (k.includes("authentication")) return "key";
  if (k.includes("call")) return "explorer";
  if (k.includes("sandbox")) return "flask";
  if (k.includes("event")) return "status";
  if (k.includes("tool")) return "tools";
  return "doc";
};

// A dropdown row shows the line without its closing full stop.
const rowDesc = (s) => String(s || "").replace(/\.$/, "");

// Is the reader in this chapter? On its landing page or on one of its lessons.
const inGroup = (pathname, g) => under(pathname, g.to) || (g.children || []).some((c) => !!c.to && under(pathname, c.to));

export default function DevelopersDropdown({ to = "/build", label = "Developer resources", resources = [], position, mobile, onClick }) {
  const { nav = {} } = usePluginData("ia-nav") || {};
  const root = norm(to);
  const groups = nav[root] || [];
  const pathname = norm(useLocation().pathname);
  const { open, rootProps, triggerProps } = useNavPanel(root);

  if (mobile) {
    return (
      <MobileSection id={root} label={label} to={to} onNavigate={onClick}>
        <div className="ia-mnav__flat">
          {groups.map((g, i) => (
            <React.Fragment key={`g${i}`}>
              <MobileLink flat to={g.to} here={pathname === g.to} onNavigate={onClick}>{g.label}</MobileLink>
              {(g.children || []).map((c, j) => (
                <MobileLink key={j} flat sub {...linkProps(c)} here={!!c.to && under(pathname, c.to)} onNavigate={onClick}>{c.label}</MobileLink>
              ))}
            </React.Fragment>
          ))}
          <div className="ia-mnav__label">Live tools</div>
          {resources.map((r, i) => (
            <MobileLink key={`r${i}`} flat {...linkProps(r)} onNavigate={onClick}>{r.label}</MobileLink>
          ))}
        </div>
      </MobileSection>
    );
  }

  return (
    <div
      className={clsx("navbar__item", "dropdown", "dropdown--nocaret", "ia-tn", open && "dropdown--show", position === "right" && "dropdown--right")}
      {...rootProps}
    >
      <Link className="navbar__link dev-trigger ia-tn__trigger" to={to} {...triggerProps}>
        <span className="dev-trigger__lead" aria-hidden="true">{ICONS.explorer}</span>
        {label}
        <span className="dev-trigger__caret" aria-hidden="true">▾</span>
      </Link>
      <div className="dropdown__menu dev-panel ia-tn__panel">
        {/* col 1: the chapters of the learning path */}
        <div className="dev-col dev-col--path">
          <div className="dev-col__title">{label}</div>
          <ul className="dev-list">
            {groups.map((g, i) => (
              <li key={i}>
                <Link
                  className={clsx("dev-row", "ia-tn-st", inGroup(pathname, g) && "is-here")}
                  style={{ "--i": i }}
                  aria-current={inGroup(pathname, g) ? "true" : undefined}
                  to={g.to}
                >
                  <span className="dev-ic" aria-hidden="true">{ICONS[groupIcon(g.label)]}</span>
                  <span className="dev-row__text">
                    {g.label}
                    {g.desc && <small className="dev-row__desc">{rowDesc(g.desc)}</small>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* col 2: the live tools */}
        <div className="dev-col">
          <div className="dev-col__title">Live tools</div>
          <ul className="dev-list">
            {resources.map((r, i) => (
              <li key={i}>
                <Link className="dev-row ia-tn-st" style={{ "--i": groups.length + i }} {...linkProps(r)}>
                  <span className="dev-ic" aria-hidden="true">{ICONS[r.icon] || ICONS.doc}</span>
                  <span className="dev-row__text">
                    {r.label}
                    {r.desc && <small className="dev-row__desc">{r.desc}</small>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
