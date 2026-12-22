import React, { useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import { usePluginData } from "@docusaurus/useGlobalData";
import { typeChip } from "@site/src/components/rail/resolve";
import { Chevron, MobileFold, MobileLink, MobileSection, norm, under, useNavPanel } from "@site/src/components/topnav";

// One section of the top nav (DOC-1814, reshaped by DOC-1834). Everything is
// derived from sidebars.ia.js through the ia-nav plugin.
// - Desktop, a product: a panel that lists each topic once, with one chip per
//   content type it has (Concepts, Guides, Resources). The three types sit on
//   top as a legend, and each is the link to its own overview.
// - Desktop, `panel: false` (Get started): a plain link.
// - Phone: one row of the main menu; a tap slides in the section, with its
//   three types as groups that fold.

const linkProps = (n) => (n.href ? { href: n.href } : { to: n.to });

// What each content type answers, in three words, and its icon.
const TYPES = {
  Concept: { icon: "concept", caption: "How it works" },
  Guide: { icon: "guide", caption: "Step by step" },
  Ref: { icon: "ref", caption: "Look it up" },
};
const typeOf = (t) => TYPES[typeChip(t.to)] || TYPES.Concept;
const TypeIcon = ({ type }) => <span className={`ia-type-icon ia-type-icon--${type.icon}`} aria-hidden="true" />;

// The sentence a chip stands for: the legend shows it while the chip is
// pointed at or focused, and the chip carries it as its accessible name.
const inLine = (l) => l.replace(/^The /, "the ");
const verb = (l) => (/[^s]s$/.test(l.replace(/\s*\(.*\)$/, "")) ? "work" : "works");
const lineOf = (key, topic) =>
  key === "Concept" ? `How ${inLine(topic)} ${verb(topic)}` : key === "Guide" ? `Step by step: ${topic}` : `Look up: ${topic}`;

// Is the reader in this cell's group? `at` is the folder the group's pages
// share; `ats` lists the pages of a group that shares none.
const inCell = (pathname, c) => !!c && (c.at ? under(pathname, c.at) : (c.ats || []).includes(pathname));

// Split the topics into two columns, in reading order down each column.
const columns = (rows) => {
  const half = Math.ceil(rows.length / 2);
  return [rows.slice(0, half), rows.slice(half)].filter((c) => c.length);
};

function ProductPanel({ data, pathname }) {
  // `lens`: the type pointed at in the legend. `at`: the chip pointed at.
  const [lens, setLens] = useState(null);
  const [at, setAt] = useState(null);
  const types = data.types.map((t) => ({ ...t, key: typeChip(t.to), type: typeOf(t) }));
  let i = 0; // order of appearance, for the rows that rise in
  const clear = () => {
    setLens(null);
    setAt(null);
  };

  return (
    <div className="ia-tn-pk" data-lens={lens || undefined} data-at={at ? at.key : undefined} onMouseLeave={clear}>
      <div className="ia-tn-pk__doors">
        {types.map((t) => (
          <Link
            key={t.to}
            className={clsx("ia-tn-door", "ia-tn-st", under(pathname, t.to) && "is-here")}
            style={{ "--i": i++ }}
            to={t.to}
            data-ty={t.key}
            // Pointer events: Docusaurus's Link keeps onMouseEnter for its own preloading.
            onPointerEnter={() => setLens(t.key)}
            onPointerLeave={() => setLens(null)}
            onFocus={() => setLens(t.key)}
            onBlur={() => setLens(null)}
          >
            <span className="ia-tn-chip ia-tn-chip--key">
              <TypeIcon type={t.type} />
            </span>
            <span className="ia-tn-door__text">
              {t.label}
              <small>{at && at.key === t.key ? at.line : t.type.caption}</small>
            </span>
          </Link>
        ))}
      </div>
      <div className="ia-tn-pk__list">
        {columns(data.rows).map((col, ci) => (
          <ul key={ci}>
            {col.map((row) => {
              const first = row.cells.find(Boolean);
              const here = row.cells.some((c) => inCell(pathname, c));
              const has = types.filter((t, ti) => row.cells[ti]).map((t) => t.key).join(" ");
              return (
                <li key={row.label} className="ia-tn-row ia-tn-st" style={{ "--i": i++ }} data-t={has}>
                  {/* Same target as the row's first chip, so the keyboard skips it. */}
                  <Link className={clsx("ia-tn-row__l", here && "is-here")} tabIndex={-1} to={first.to}>
                    {row.label}
                  </Link>
                  <span className="ia-tn-row__c">
                    {types.map((t, ti) => {
                      const c = row.cells[ti];
                      if (!c) return <span key={t.key} className="ia-tn-chip ia-tn-chip--no" aria-hidden="true" />;
                      const line = lineOf(t.key, row.label);
                      const cHere = inCell(pathname, c);
                      const point = () => setAt({ key: t.key, line });
                      return (
                        <Link
                          key={t.key}
                          className={clsx("ia-tn-chip", cHere && "is-here")}
                          to={c.to}
                          data-ty={t.key}
                          aria-label={`${row.label}: ${t.label}. ${line}`}
                          aria-current={cHere ? (pathname === c.to ? "page" : "true") : undefined}
                          onPointerEnter={point}
                          onPointerLeave={() => setAt(null)}
                          onFocus={point}
                          onBlur={() => setAt(null)}
                        >
                          <TypeIcon type={t.type} />
                        </Link>
                      );
                    })}
                  </span>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}

// A group's third level shows only when the group has no landing page of its
// own (same rule the sidebar-derived tree has always used).
const deep = (g) => (g.children && g.children.length && !g.hub ? g.children : []);

function MobileProduct({ tree, pathname, onNavigate }) {
  // Open on the type the reader is in, or on the first one.
  const current = tree.findIndex((t) => under(pathname, t.to));
  return tree.map((t, ti) => {
    const type = typeOf(t);
    return (
      <MobileFold
        key={t.to}
        startOpen={ti === Math.max(0, current)}
        here={ti === current}
        count={t.children.length}
        head={
          <>
            <TypeIcon type={type} />
            <span className="ia-macc__t">
              {t.label}
              <small>{type.caption}</small>
            </span>
          </>
        }
      >
        <MobileLink to={t.to} overview onNavigate={onNavigate}>{`${t.label} overview`}</MobileLink>
        {t.children.map((g) => (
          <React.Fragment key={g.to}>
            <MobileLink to={g.to} here={!deep(g).length && under(pathname, g.to)} onNavigate={onNavigate}>
              {g.label}
            </MobileLink>
            {deep(g).map((y) => (
              <MobileLink key={y.to} to={y.to} sub here={under(pathname, y.to)} onNavigate={onNavigate}>
                {y.label}
              </MobileLink>
            ))}
          </React.Fragment>
        ))}
      </MobileFold>
    );
  });
}

export default function SectionDropdown({ to, label, items = [], position, mobile, panel = true, onClick }) {
  const { nav = {}, topics = {}, tops = {} } = usePluginData("ia-nav") || {};
  const root = norm(to);
  const pathname = norm(useLocation().pathname);
  // Items passed in config take precedence over the derived tree (legacy flat list).
  const tree = items.length ? null : nav[root];
  const data = items.length ? null : topics[root];
  const { open, rootProps, triggerProps } = useNavPanel(root);
  const active = under(pathname, root);

  if (mobile) {
    // A section with no content types (Get started): every top-level entry of
    // its sidebar, pages included, in sidebar order.
    const flat = tree && !data ? tops[root] || tree : null;
    return (
      <MobileSection id={root} label={label} to={to} onNavigate={onClick}>
        {data && tree ? (
          <MobileProduct tree={tree} pathname={pathname} onNavigate={onClick} />
        ) : (
          <div className="ia-mnav__flat">
            {(flat || items).map((n, i) => (
              <MobileLink key={i} flat {...linkProps(n)} here={!!n.to && under(pathname, n.to)} onNavigate={onClick}>
                {n.label}
              </MobileLink>
            ))}
          </div>
        )}
      </MobileSection>
    );
  }

  const hasPanel = panel && (data || items.length > 0);
  if (!hasPanel) {
    return (
      <Link className={clsx("navbar__item", "navbar__link", active && "navbar__link--active")} to={to}>
        {label}
      </Link>
    );
  }

  return (
    <div
      className={clsx("navbar__item", "dropdown", "dropdown--nocaret", "ia-tn", open && "dropdown--show", position === "right" && "dropdown--right")}
      {...rootProps}
    >
      <Link className={clsx("navbar__link", "ia-tn__trigger", active && "navbar__link--active")} to={to} {...triggerProps}>
        {label}
        <Chevron />
      </Link>
      {data ? (
        <div className="dropdown__menu ia-tn__panel">
          <ProductPanel data={data} pathname={pathname} />
        </div>
      ) : (
        <ul className="dropdown__menu ia-tn__panel ia-tn__panel--list">
          {items.map((item, i) => (
            <li key={i}>
              <Link className="dropdown__link" {...linkProps(item)}>{item.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
