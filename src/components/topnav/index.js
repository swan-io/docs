import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import useIsomorphicLayoutEffect from "@docusaurus/useIsomorphicLayoutEffect";
import { useNavbarMobileSidebar } from "@docusaurus/theme-common/internal";

// Shared behaviour of the top nav (DOC-1834), used by SectionDropdown and
// DevelopersDropdown:
// - desktop: one panel open at a time across the bar, a hover that forgives
//   (a short delay before the first panel, a grace period before it closes),
//   opening on keyboard focus, Escape to close, and one surface that glides
//   from panel to panel and follows a panel that changes size (NavSurface);
// - phone: a short main list, then one section that slides in (MobileSection).
// Styles: src/css/ia-topnav.css.

const OPEN_DELAY = 90; // ms before the first panel opens: crossing the bar opens nothing
const CLOSE_GRACE = 220; // ms a panel stays once the pointer left: a diagonal move keeps it
const BLUR_GRACE = 60; // ms after focus left: focus landing on the next item glides, not blinks
const EDGE = 8; // px kept between a panel and the edge of the window

export const norm = (s) => {
  let r = String(s || "").trim();
  if (!r.startsWith("/")) r = "/" + r;
  return r.length > 1 ? r.replace(/\/+$/, "") : r;
};

// True when `pathname` is `route` or a page under it.
export const under = (pathname, route) => !!route && (pathname === route || pathname.startsWith(route + "/"));

function createStore() {
  let value = null;
  const subs = new Set();
  return {
    get: () => value,
    set(v) {
      if (v === value) return;
      value = v;
      subs.forEach((f) => f());
    },
    subscribe(f) {
      subs.add(f);
      return () => subs.delete(f);
    },
  };
}
const none = () => null;
const useStore = (s) => useSyncExternalStore(s.subscribe, s.get, none);

const desk = createStore(); // id of the open desktop panel
const phone = createStore(); // id of the open phone section

let tOpen;
let tClose;
let muteUntil = 0;
const show = (id) => {
  clearTimeout(tOpen);
  clearTimeout(tClose);
  desk.set(id);
};
const enter = (id) => {
  clearTimeout(tOpen);
  clearTimeout(tClose);
  if (desk.get() === id) return;
  // Another panel is open: switch at once. None is open: wait a moment.
  if (desk.get()) desk.set(id);
  else tOpen = setTimeout(() => desk.set(id), OPEN_DELAY);
};
const leave = (grace) => {
  clearTimeout(tOpen);
  clearTimeout(tClose);
  if (desk.get()) tClose = setTimeout(() => desk.set(null), grace);
};

export const Chevron = () => (
  <svg className="ia-tn-cv" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4 6.2 8 10.2 12 6.2" />
  </svg>
);

export const Arrow = () => (
  <svg className="ia-tn-arrow" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

// Desktop: the state and the props of one nav item that owns a panel.
// Spread `rootProps` on the item, `triggerProps` on its link, and give the
// link the class `ia-tn__trigger` and the panel the class `ia-tn__panel`.
export function useNavPanel(id) {
  const open = useStore(desk) === id;
  const root = useRef(null);
  const { pathname } = useLocation();

  // A click on a link changes the page: the panel has done its job.
  useEffect(() => {
    show(null);
  }, [pathname]);

  const rootProps = {
    ref: root,
    "data-tn": id,
    onMouseEnter: () => enter(id),
    onMouseLeave: () => leave(CLOSE_GRACE),
    onFocus: () => {
      if (Date.now() > muteUntil) show(id);
    },
    onBlur: (e) => {
      const el = e.currentTarget;
      if (!el.contains(e.relatedTarget) && !el.matches(":hover")) leave(BLUR_GRACE);
    },
    onKeyDown: (e) => {
      if (e.key !== "Escape" || desk.get() !== id) return;
      // Close, and hand the focus back to the item without opening it again.
      muteUntil = Date.now() + 80;
      show(null);
      const t = root.current && root.current.querySelector(".ia-tn__trigger");
      if (t) t.focus();
    },
  };

  const triggerProps = {
    "aria-haspopup": "true",
    "aria-expanded": open,
    onKeyDown: (e) => {
      if (e.key !== "ArrowDown") return;
      e.preventDefault();
      show(id);
      requestAnimationFrame(() => {
        // A panel can name where the keyboard lands (`data-tn-start`); if it
        // names nothing, the first link takes the focus.
        const panel = root.current && root.current.querySelector(".ia-tn__panel");
        const first = panel && (panel.querySelector("[data-tn-start]") || panel.querySelector("a[href]:not([tabindex='-1'])"));
        if (first) first.focus();
      });
    },
  };

  return { open, rootProps, triggerProps };
}

// Keep a panel inside the window: a panel wider than the room on its side
// shifts back by what sticks out. A panel that grows once open gives the
// width it can reach in `data-tn-full`, so it is placed for that width from
// the start and never moves under the pointer.
function fit(item, panel) {
  panel.style.left = "";
  panel.style.right = "";
  const vw = document.documentElement.clientWidth;
  const ir = item.getBoundingClientRect();
  const w = Math.min(Math.max(panel.offsetWidth, Number(panel.dataset.tnFull) || 0), vw - 2 * EDGE);
  if (item.classList.contains("dropdown--right")) {
    const out = EDGE - (ir.right - w);
    if (out > 0) panel.style.right = `${-out}px`;
  } else {
    const out = ir.left + w - (vw - EDGE);
    if (out > 0) panel.style.left = `${-Math.min(out, Math.max(0, ir.left - EDGE))}px`;
  }
}

// Desktop: the one surface behind the open panel, and the line under its
// label. Both move from item to item, so switching products reads as one
// menu that changes, not as four menus that blink. Registered as the navbar
// item type `custom-navSurface`; listed once in docusaurus.config.js.
export function NavSurface({ mobile }) {
  const id = useStore(desk);
  const gl = useRef(null);
  const ink = useRef(null);
  const wasOpen = useRef(false);

  const place = (jump) => {
    const g = gl.current;
    const k = ink.current;
    if (!g || !k) return;
    const bar = g.closest(".navbar");
    const item = id && bar ? bar.querySelector(`.ia-tn[data-tn="${id}"]`) : null;
    const panel = item ? item.querySelector(".ia-tn__panel") : null;
    const trigger = item ? item.querySelector(".ia-tn__trigger") : null;
    if (!panel || !trigger) {
      g.classList.remove("is-open");
      k.classList.remove("is-open");
      return;
    }
    fit(item, panel);
    const b = bar.getBoundingClientRect();
    const a = panel.getBoundingClientRect();
    const l = trigger.getBoundingClientRect();
    if (jump) {
      g.classList.add("no-anim");
      k.classList.add("no-anim");
    }
    g.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
    g.style.width = `${a.width}px`;
    g.style.height = `${a.height}px`;
    k.style.transform = `translate(${l.left - b.left}px, ${l.bottom - b.top + 1}px)`;
    k.style.width = `${l.width}px`;
    if (jump) {
      void g.offsetWidth; // apply the position before the transition comes back
      g.classList.remove("no-anim");
      k.classList.remove("no-anim");
    }
    g.classList.add("is-open");
    // The Developer resources button is outlined: its border says "open".
    k.classList.toggle("is-open", !trigger.classList.contains("dev-trigger"));
  };

  useIsomorphicLayoutEffect(() => {
    // Opening from closed: appear in place. Switching: glide.
    place(!wasOpen.current);
    wasOpen.current = !!id;
  }, [id]);

  useEffect(() => {
    if (!id) return undefined;
    const onResize = () => place(true);
    window.addEventListener("resize", onResize);
    // The open panel changed size (a product panel opens its sub-panel):
    // the surface stretches to fit, at its own pace.
    const g = gl.current;
    const bar = g && g.closest(".navbar");
    const panel = bar && bar.querySelector(`.ia-tn[data-tn="${id}"] .ia-tn__panel`);
    let ro;
    if (panel && typeof ResizeObserver !== "undefined") {
      let first = true;
      ro = new ResizeObserver(() => {
        // The first call reports the size the panel opened with: already placed.
        if (first) first = false;
        else place(false);
      });
      ro.observe(panel);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      if (ro) ro.disconnect();
    };
  }, [id]);

  if (mobile) return null;
  return (
    <>
      <span ref={gl} className="ia-tn-gl" aria-hidden="true" />
      <span ref={ink} className="ia-tn-ink" aria-hidden="true" />
    </>
  );
}

// Phone: one row of the main menu. A tap slides in the section's own pane,
// with a way back, the section's name, and a link to its overview.
// `onNavigate` closes the phone menu (Docusaurus passes it as `onClick`).
export function MobileSection({ id, label, to, onNavigate, children }) {
  const open = useStore(phone) === id;
  const { shown } = useNavbarMobileSidebar();
  const { pathname } = useLocation();
  const row = useRef(null);
  const back = useRef(null);
  const moved = useRef(false);

  // The menu opens on its main list every time.
  useEffect(() => {
    if (!shown) phone.set(null);
  }, [shown]);
  useEffect(() => {
    phone.set(null);
  }, [pathname]);

  // Keep the keyboard where the eyes are: in the pane, then back on the row.
  useEffect(() => {
    if (open) {
      moved.current = true;
      if (back.current) back.current.focus({ preventScroll: true });
    } else if (moved.current) {
      moved.current = false;
      if (shown && row.current) row.current.focus({ preventScroll: true });
    }
  }, [open]);

  return (
    <li className={clsx("menu__list-item", "ia-mnav", open && "is-open")}>
      <button ref={row} type="button" className="ia-mnav__row" aria-expanded={open} onClick={() => phone.set(id)}>
        {label}
        <Chevron />
      </button>
      <div className="ia-mnav__pane" role="group" aria-label={label}>
        <button ref={back} type="button" className="ia-mnav__back" onClick={() => phone.set(null)}>
          <Chevron />
          Main menu
        </button>
        <div className="ia-mnav__title">
          <b>{label}</b>
          <Link className="ia-mnav__ov" to={to} onClick={onNavigate}>
            Overview
            <Arrow />
          </Link>
        </div>
        {children}
      </div>
    </li>
  );
}

// Phone: a group that folds, inside a section pane.
export function MobileFold({ head, count, startOpen, here, children }) {
  const [open, setOpen] = useState(!!startOpen);
  return (
    <div className={clsx("ia-macc", open && "is-open", here && "is-here")}>
      <button type="button" className="ia-macc__h" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {head}
        {count != null && <em>{count}</em>}
        <Chevron />
      </button>
      {/* `inert` as a string: React 18 drops the boolean form (same workaround as the theme's phone menu). */}
      <div className="ia-macc__b" inert={open ? undefined : ""}>
        <div>{children}</div>
      </div>
    </div>
  );
}

// Phone: one link row of a section pane.
export function MobileLink({ to, href, here, sub, flat, overview, onNavigate, children }) {
  const external = /^https?:\/\//.test(href || "");
  const target = href ? { href, ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}) } : { to };
  return (
    <Link
      className={clsx("ia-mnav__link", sub && "ia-mnav__link--sub", flat && "ia-mnav__link--flat", overview && "ia-mnav__link--ov", here && "is-here")}
      aria-current={here ? "true" : undefined}
      onClick={onNavigate}
      {...target}
    >
      {children}
    </Link>
  );
}
