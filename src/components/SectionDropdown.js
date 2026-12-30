import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import { usePluginData } from "@docusaurus/useGlobalData";
import useIsomorphicLayoutEffect from "@docusaurus/useIsomorphicLayoutEffect";
import { typeChip } from "@site/src/components/rail/resolve";
import { Arrow, Chevron, MobileFold, MobileLink, MobileSection, norm, placeSurface, under, useNavPanel } from "@site/src/components/topnav";

// One section of the top nav (DOC-1814, reshaped by DOC-1834). Everything is
// derived from sidebars.ia.js through the ia-nav plugin.
// - Desktop, a product: a panel that opens as a plain list, each topic once.
//   Pointing at a topic opens a sub-panel beside its row, as tall as what it
//   holds: for each content type the topic has (Concepts, Guides, Resources),
//   what the type is for, then its pages by name. A type that is one page
//   shows that page's lede and sections; a topic of four pages or fewer shows
//   the sections of each page (the plugin reads both from the pages). The
//   three type overviews sit under the list.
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

// Is the reader in this cell's group? `at` is the folder the group's pages
// share; `ats` lists the pages of a group that shares none.
const inCell = (pathname, c) => !!c && (c.at ? under(pathname, c.at) : (c.ats || []).includes(pathname));

// The widths of the product panel, in px (same values in ia-topnav.css).
const LIST_W = 252;
const PANE_W = 408;
const PRODUCT_PANEL_FULL = LIST_W + PANE_W;

const AIM_HOLD = 240; // ms a row waits when the pointer is heading for the sub-panel

// Where the sub-panel sits beside its row, in px.
const PANE_LIFT = 12; // the sub-panel starts this far above the row
const SNAP_TOP = 40; // closer than this to the top of the list: flush with the top
const SNAP_FOOT = 28; // closer than this to the foot of the list: flush with the foot

const Go = () => (
  <svg className="ia-tn-go" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M6.2 4 10.2 8 6.2 12" />
  </svg>
);

// Is the point `p` inside the triangle `a`, `b`, `c`?
function inTriangle(p, a, b, c) {
  const side = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = side(p, a, b);
  const d2 = side(p, b, c);
  const d3 = side(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

// The sub-panel of one topic: a block per content type the topic has. The
// heading says what the type is for and, when the group has a landing page,
// is the link to it. Its links stay out of the Tab order: the panel moves the
// focus through them itself (see `onKeyDown` in ProductPanel).
function SubPanel({ row, types, pathname }) {
  let i = 0; // order of appearance, for the rows that rise in
  return types.map((t, ti) => {
    const c = row.cells[ti];
    if (!c) return null;
    const head = (
      <>
        <span className="ia-tn-chip ia-tn-chip--key">
          <TypeIcon type={t.type} />
        </span>
        <b>{t.type.caption}</b>
        <small>{t.label}</small>
      </>
    );
    return (
      <div key={t.key} className="ia-tn-sec">
        {c.hub ? (
          <Link
            className={clsx("ia-tn-sec__h", "ia-tn-st", pathname === c.to && "is-here")}
            style={{ "--i": i++ }}
            to={c.to}
            tabIndex={-1}
            aria-label={`${row.label}: ${t.label}. ${t.type.caption}`}
            aria-current={pathname === c.to ? "page" : undefined}
          >
            {head}
            <Arrow />
          </Link>
        ) : (
          <div className="ia-tn-sec__h ia-tn-st" style={{ "--i": i++ }}>
            {head}
          </div>
        )}
        {c.links.length > 0 && c.detail && (
          // A cell with room to spare: each page with what it holds.
          <div className={clsx("ia-tn-pgs", c.links.length < 2 && "ia-tn-pgs--one")}>
            {c.links.map((l) => {
              const here = under(pathname, l.to);
              const secs = l.secs || [];
              return (
                <div key={l.to} className={clsx("ia-tn-pg", c.page && "ia-tn-pg--big")}>
                  <Link
                    className={clsx("ia-tn-pg__t", "ia-tn-st", here && "is-here")}
                    style={{ "--i": i++ }}
                    to={l.to}
                    tabIndex={-1}
                    aria-current={here ? (pathname === l.to ? "page" : "true") : undefined}
                  >
                    <span>
                      <b>{l.label}</b>
                      {l.lede && <small>{l.lede}</small>}
                    </span>
                    {c.page && <Arrow />}
                  </Link>
                  {secs.length > 0 && (
                    <>
                      {c.page && (
                        <div className="ia-tn-lab ia-tn-st" style={{ "--i": i++ }}>
                          On this page
                        </div>
                      )}
                      <ul className={clsx("ia-tn-toc", c.page && secs.length > 3 && "ia-tn-toc--two")}>
                        {secs.map((x) => (
                          <li key={x.id}>
                            <Link className="ia-tn-st" style={{ "--i": i++ }} to={`${l.to}#${x.id}`} tabIndex={-1}>
                              {x.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {c.links.length > 0 && !c.detail && (
          <ul className={clsx("ia-tn-links", c.links.length < 2 && "ia-tn-links--one")}>
            {c.links.map((l) => {
              const here = under(pathname, l.to);
              return (
                <li key={l.to}>
                  <Link
                    className={clsx("ia-tn-st", here && "is-here")}
                    style={{ "--i": i++ }}
                    to={l.to}
                    tabIndex={-1}
                    aria-current={here ? (pathname === l.to ? "page" : "true") : undefined}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  });
}

function ProductPanel({ label, to, data, pathname, open }) {
  // `at`: the index of the topic whose sub-panel shows, or null (the list alone).
  const [at, setAt] = useState(null);
  const cur = useRef(null); // `at`, for the handlers
  const box = useRef(null);
  const pill = useRef(null);
  const pane = useRef(null);
  const pts = useRef([]); // the last places of the pointer
  const hold = useRef(0);
  const touch = useRef(false);
  const types = data.types.map((t) => ({ ...t, key: typeChip(t.to), type: typeOf(t) }));
  let i = 0; // order of appearance, for the rows that rise in
  cur.current = at;

  const pick = (ri) => {
    clearTimeout(hold.current);
    setAt(ri);
  };

  // Every opening starts from the list alone. On the way out the sub-panel
  // stays for the time the panel takes to close (NavSurface, topnav/index.js).
  useEffect(() => {
    let t = 0;
    if (open) pick(null);
    else t = setTimeout(() => pick(null), 240);
    return () => {
      clearTimeout(t);
      clearTimeout(hold.current);
    };
  }, [open]);

  // One tint marks the open topic and glides from row to row.
  useIsomorphicLayoutEffect(() => {
    const p = pill.current;
    if (!p) return;
    const el = at != null && box.current ? box.current.querySelector(`[data-r="${at}"]`) : null;
    if (!el) {
      p.dataset.on = "";
      return;
    }
    const fresh = p.dataset.on !== "1";
    if (fresh) p.classList.add("no-anim"); // the first tint appears in place
    p.style.transform = `translateY(${el.offsetTop}px)`;
    p.style.height = `${el.offsetHeight}px`;
    if (fresh) {
      void p.offsetWidth; // apply the position before the transition comes back
      p.classList.remove("no-anim");
    }
    p.dataset.on = "1";
  }, [at]);

  // The sub-panel is as tall as what it holds and sits beside its row. Its
  // height and offset are written on the element (`data-h`, `data-top`) for
  // the surface, which is then asked to follow.
  useIsomorphicLayoutEffect(() => {
    const p = pane.current;
    const root = box.current;
    if (!p || !root) return;
    const el = at != null ? root.querySelector(`[data-r="${at}"]`) : null;
    if (!el) {
      p.style.height = "";
      p.style.transform = "";
      p.dataset.on = "";
      delete p.dataset.h;
      delete p.dataset.top;
      placeSurface();
      return;
    }
    const list = root.querySelector(".ia-tn-sl");
    const rows = root.querySelector(".ia-tn-sl__rows");
    let h = 0;
    Array.from(p.children).forEach((c) => {
      h = Math.max(h, c.offsetTop + c.offsetHeight);
    });
    h += parseFloat(getComputedStyle(p).paddingBottom) || 0;
    const room = list.offsetHeight;
    let top = Math.max(0, Math.min(el.offsetTop + rows.offsetTop - list.offsetTop - PANE_LIFT, room - h));
    if (top < SNAP_TOP) top = 0;
    if (room >= h && room - (top + h) < SNAP_FOOT) top = room - h;
    const fresh = p.dataset.on !== "1";
    if (fresh) p.classList.add("no-anim"); // the first sub-panel appears in place
    p.style.height = `${h}px`;
    p.style.transform = top ? `translateY(${top}px)` : "";
    p.dataset.h = String(h);
    p.dataset.top = String(top);
    if (fresh) {
      void p.offsetWidth; // apply the place before the transition comes back
      p.classList.remove("no-anim");
    }
    p.dataset.on = "1";
    placeSurface();
  }, [at]);

  const track = (e) => {
    const p = pts.current;
    p.push({ x: e.clientX, y: e.clientY });
    if (p.length > 4) p.shift();
  };
  // A diagonal move toward the sub-panel must not switch topics on the way:
  // a row the pointer crosses while it heads there waits a moment.
  const aim = (ri) => {
    clearTimeout(hold.current);
    const p = pts.current;
    const r = cur.current != null && pane.current ? pane.current.getBoundingClientRect() : null;
    if (r && r.width && p.length > 1) {
      const p0 = p[0];
      const p1 = p[p.length - 1];
      if (p1.x - p0.x > 2 && inTriangle(p1, p0, { x: r.left, y: r.top - 40 }, { x: r.left, y: r.bottom + 40 })) {
        hold.current = setTimeout(() => setAt(ri), AIM_HOLD);
        return;
      }
    }
    setAt(ri);
  };

  // Keyboard: down and up through the topics; right or Tab into the
  // sub-panel; Tab and the arrows through its links, then on to the next
  // topic; left or Escape back to the topic. Escape on a topic closes the
  // panel (useNavPanel).
  const onKeyDown = (e) => {
    const root = box.current;
    const t = e.target;
    if (!root || !t.closest) return;
    const rows = Array.from(root.querySelectorAll(".ia-tn-row"));
    const links = Array.from(root.querySelectorAll(".ia-tn-pane a[href]"));
    const tab = e.key === "Tab" && !e.shiftKey;
    const back = e.key === "Tab" && e.shiftKey;
    const go = (el) => {
      if (!el) return false;
      e.preventDefault();
      el.focus();
      return true;
    };
    const row = t.closest(".ia-tn-row");
    if (row) {
      const ri = rows.indexOf(row);
      if (e.key === "ArrowDown") go(rows[ri + 1]);
      else if (e.key === "ArrowUp") go(rows[ri - 1] || root.closest(".ia-tn").querySelector(".ia-tn__trigger"));
      else if (e.key === "ArrowRight" || tab) go(links[0]);
      return;
    }
    if (!t.closest(".ia-tn-pane")) return;
    const li = links.indexOf(t);
    const on = rows[cur.current];
    if (e.key === "Escape" || e.key === "ArrowLeft" || (back && li === 0)) {
      if (go(on)) e.stopPropagation();
    } else if (back || e.key === "ArrowUp") go(links[li - 1]);
    else if (e.key === "ArrowDown") go(links[li + 1]);
    else if (tab) go(links[li + 1] || rows[cur.current + 1] || root.querySelector(".ia-tn-sl__f a"));
  };

  const shown = at != null ? data.rows[at] : null;
  return (
    <div ref={box} className={clsx("ia-tn-sp", shown && "has-pane")} onKeyDown={onKeyDown} onPointerMove={track}>
      <div className="ia-tn-sl">
        <div className="ia-tn-sl__h ia-tn-st" style={{ "--i": i++ }}>
          <b>{label}</b>
          <Link className="ia-tn-ov" to={to} aria-label={`${label} overview`}>
            Overview
            <Arrow />
          </Link>
        </div>
        <ul className="ia-tn-sl__rows">
          <li ref={pill} className={clsx("ia-tn-pill", shown && "is-on")} aria-hidden="true" role="presentation" />
          {data.rows.map((row, ri) => {
            const cells = row.cells.filter(Boolean);
            const first = cells[0];
            // An entry that is one page: the row is the link to it, and says so with the icon of its type.
            const one = cells.length === 1 && first.page ? types[row.cells.indexOf(first)] : null;
            const here = row.cells.some((c) => inCell(pathname, c));
            return (
              <li key={row.label}>
                <Link
                  className={clsx("ia-tn-row", "ia-tn-st", ri === at && "is-on", here && "is-here")}
                  style={{ "--i": i++ }}
                  to={first.to}
                  data-r={ri}
                  data-tn-start={ri === 0 ? "" : undefined}
                  aria-current={here ? (pathname === first.to ? "page" : "true") : undefined}
                  // Pointer events: Docusaurus's Link keeps onMouseEnter for its own preloading.
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") aim(ri);
                  }}
                  onPointerDown={(e) => {
                    touch.current = e.pointerType === "touch";
                  }}
                  onFocus={() => pick(ri)}
                  // A finger cannot point: the first tap on a topic opens its sub-panel.
                  onClick={(e) => {
                    if (!touch.current || one || cur.current === ri) return;
                    e.preventDefault();
                    pick(ri);
                  }}
                >
                  <span>{row.label}</span>
                  {one ? <TypeIcon type={one.type} /> : <Go />}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="ia-tn-sl__f ia-tn-st" style={{ "--i": i++ }}>
          {types.map((t) => (
            <Link key={t.to} className={clsx(under(pathname, t.to) && "is-here")} to={t.to} aria-label={`${label}: ${t.label} overview`}>
              <TypeIcon type={t.type} />
              {t.label}
            </Link>
          ))}
        </div>
      </div>
      <div
        ref={pane}
        className="ia-tn-pane"
        role="group"
        aria-label={shown ? shown.label : undefined}
        onPointerEnter={() => clearTimeout(hold.current)}
      >
        {/* Keyed by topic, so the rows rise in again on every change. */}
        {shown && <SubPanel key={at} row={shown} types={types} pathname={pathname} />}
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
        <div className="dropdown__menu ia-tn__panel" data-tn-full={PRODUCT_PANEL_FULL}>
          <ProductPanel label={label} to={to} data={data} pathname={pathname} open={open} />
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
