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
//   from panel to panel and follows a panel that changes size (NavSurface).
//   Under a product panel the surface is in two parts, the list and the
//   sub-panel beside the pointed row, drawn as one shape. From a closed bar
//   the line under the label opens into the panel, and a closing panel goes
//   back into the line;
// - phone: a short main list, then one section that slides in (MobileSection).
// Styles: src/css/ia-topnav.css.

const OPEN_DELAY = 90; // ms before the first panel opens: crossing the bar opens nothing
const CLOSE_GRACE = 220; // ms a panel stays once the pointer left: a diagonal move keeps it
const BLUR_GRACE = 60; // ms after focus left: focus landing on the next item glides, not blinks
const EDGE = 8; // px kept between a panel and the edge of the window
const JOIN = 10; // px: the overlap of the two parts of a split surface, and the radius of its inner corners (ia-topnav.css)
const IN_MS = 250; // ms: the line under the label opens into the panel (ia-topnav.css: .is-in, ia-tn-line-in)
const OUT_MS = 180; // ms: the panel closes back into the line (ia-topnav.css: .is-out, ia-tn-line-out)
// A reader who asks for less motion gets an instant panel.
const still = () => typeof window === "undefined" || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

// A panel whose parts moved without a change of size (the sub-panel went to
// another row) asks the surface to follow.
let surface = null;
export const placeSurface = () => {
  if (surface) surface(false);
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
// With no panel open, the line rests under the label of the section the
// reader is in, and glides to the next one when the section changes (doc
// pages feel, part 14 in ia-feel.css).
export function NavSurface({ mobile }) {
  const id = useStore(desk);
  const { pathname } = useLocation();
  const surf = useRef(null);
  const gl = useRef(null);
  const gl2 = useRef(null); // the sub-panel's part of the surface
  const above = useRef(null); // the inner corner over the sub-panel
  const below = useRef(null); // the inner corner under it
  const ink = useRef(null);
  const wasOpen = useRef(false);
  const last = useRef(null); // the id before this one
  const closing = useRef(null); // the item whose panel is on its way out
  const tIn = useRef(0);
  const tOut = useRef(0);
  const drawn = useRef(false); // the line has been placed once

  // Where the line rests: under the label of the current section. The
  // Developer resources button is outlined and takes no line. "Get started"
  // is a plain link with its own padding: the line goes under its text.
  const home = () => {
    const k = ink.current;
    const bar = k && k.closest(".navbar");
    const t = bar && bar.querySelector(
      ".ia-tn > .ia-tn__trigger.navbar__link--active:not(.dev-trigger), .navbar__items > a.navbar__item.navbar__link--active",
    );
    if (!t || t.offsetParent === null) return null;
    const b = bar.getBoundingClientRect();
    const l = t.getBoundingClientRect();
    if (t.classList.contains("ia-tn__trigger")) return { x: l.left - b.left, y: l.bottom - b.top + 1, w: l.width };
    const c = getComputedStyle(t);
    const pl = parseFloat(c.paddingLeft) || 0;
    const pr = parseFloat(c.paddingRight) || 0;
    const pb = parseFloat(c.paddingBottom) || 0;
    return { x: l.left + pl - b.left, y: l.bottom - pb - b.top + 1, w: l.width - pl - pr };
  };
  // No panel is open: the line goes home. It glides there from the label it
  // was under; it shows there at once when it was hidden, or on `jump`. A
  // page outside every section has no home, and the line fades.
  const rest = (jump) => {
    const k = ink.current;
    if (!k) return;
    const h = home();
    if (!h) {
      k.classList.remove("is-open");
      return;
    }
    const first = !drawn.current;
    drawn.current = true;
    const sudden = jump || !k.classList.contains("is-open");
    if (sudden) k.classList.add("no-anim");
    if (first) k.style.transition = "none"; // on a page that loads, the line is there with no fade
    k.style.transform = `translate(${h.x}px, ${h.y}px)`;
    k.style.width = `${h.w}px`;
    k.classList.add("is-open");
    if (sudden || first) {
      void k.offsetWidth; // apply the position before the transition comes back
      k.classList.remove("no-anim");
      k.style.transition = "";
    }
  };

  const place = (jump) => {
    const g = gl.current;
    const g2 = gl2.current;
    const fa = above.current;
    const fb = below.current;
    const k = ink.current;
    if (!g || !g2 || !fa || !fb || !k) return;
    const all = [g, g2, fa, fb, k];
    const bar = g.closest(".navbar");
    const item = id && bar ? bar.querySelector(`.ia-tn[data-tn="${id}"]`) : null;
    const panel = item ? item.querySelector(".ia-tn__panel") : null;
    const trigger = item ? item.querySelector(".ia-tn__trigger") : null;
    if (!panel || !trigger) {
      [g, g2, fa, fb].forEach((e) => e.classList.remove("is-open"));
      rest(jump);
      return;
    }
    fit(item, panel);
    const b = bar.getBoundingClientRect();
    const a = panel.getBoundingClientRect();
    const l = trigger.getBoundingClientRect();
    if (jump) all.forEach((e) => e.classList.add("no-anim"));
    // A product panel: the list has its own part of the surface, and the
    // sub-panel a second one, as tall as its content, beside the pointed row.
    const sp = panel.querySelector(".ia-tn-sp");
    surf.current.classList.toggle("is-split", !!sp);
    let w = a.width;
    let h = a.height;
    if (sp) {
      const list = sp.querySelector(".ia-tn-sl").getBoundingClientRect();
      const pane = sp.querySelector(".ia-tn-pane");
      const on = sp.classList.contains("has-pane") && !!pane.dataset.h;
      const ph = on ? Number(pane.dataset.h) : 0;
      const top = on ? Number(pane.dataset.top) || 0 : 0;
      const x = a.left - b.left + list.width;
      const y = a.top - b.top + top;
      w = list.width;
      h = Math.max(list.height, top + ph);
      // The second part starts under the list's edge, so no seam shows.
      g2.style.transform = `translate(${x - JOIN}px, ${y}px)`;
      g2.style.width = `${on ? pane.offsetWidth + JOIN : 0}px`;
      g2.style.height = `${on ? ph : g2.offsetHeight || list.height}px`;
      g2.classList.toggle("is-open", on);
      fb.style.transform = `translate(${x}px, ${y + ph}px)`;
      fb.classList.toggle("is-open", on && top + ph < list.height - JOIN - 2);
      fa.style.transform = `translate(${x}px, ${y - JOIN}px)`;
      fa.classList.toggle("is-open", on && top > JOIN + 2);
    } else {
      [g2, fa, fb].forEach((e) => e.classList.remove("is-open"));
    }
    g.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
    g.style.width = `${w}px`;
    g.style.height = `${h}px`;
    // The Developer resources button is outlined: its border says "open", and
    // the line fades where it is.
    const lined = !trigger.classList.contains("dev-trigger");
    if (lined) {
      k.style.transform = `translate(${l.left - b.left}px, ${l.bottom - b.top + 1}px)`;
      k.style.width = `${l.width}px`;
    }
    if (jump) {
      void g.offsetWidth; // apply the position before the transition comes back
      all.forEach((e) => e.classList.remove("no-anim"));
    }
    g.classList.add("is-open");
    k.classList.toggle("is-open", lined);
  };

  // Where the line under a label is: on the bar (for the surface) and as a
  // box inside the panel (for the content, which the same box uncovers).
  const measure = (pid) => {
    const g = gl.current;
    const bar = g && g.closest(".navbar");
    const item = bar && pid ? bar.querySelector(`.ia-tn[data-tn="${pid}"]`) : null;
    const panel = item ? item.querySelector(".ia-tn__panel") : null;
    const trigger = item ? item.querySelector(".ia-tn__trigger") : null;
    if (!panel || !trigger) return null;
    const b = bar.getBoundingClientRect();
    const a = panel.getBoundingClientRect();
    const l = trigger.getBoundingClientRect();
    const list = panel.querySelector(".ia-tn-sl");
    const w = list ? list.getBoundingClientRect().width : a.width;
    panel.style.setProperty("--tn-ll", `${Math.max(0, l.left - a.left)}px`);
    panel.style.setProperty("--tn-lr", `${Math.max(0, a.right - l.right)}px`);
    // The room right of the list (the sub-panel's): the box never crosses it.
    panel.style.setProperty("--tn-lr1", `${Math.max(0, a.width - w)}px`);
    return { panel, x: l.left - b.left, y: a.top - b.top, w: l.width, inkY: l.bottom - b.top + 1 };
  };

  const endIntro = () => {
    clearTimeout(tIn.current);
    const g = gl.current;
    if (!g) return;
    g.classList.remove("is-in");
    const bar = g.closest(".navbar");
    const p = bar && bar.querySelector(".ia-tn__panel.is-in");
    if (p) p.classList.remove("is-in");
  };
  // From a closed bar: the surface starts as the line under the label and
  // opens into the panel, and the line itself draws from its middle.
  const intro = () => {
    const g = gl.current;
    const k = ink.current;
    const m = g && k ? measure(id) : null;
    if (!m) return;
    const end = [g.style.transform, g.style.width, g.style.height, k.style.transform, k.style.width];
    [g, k].forEach((e) => e.classList.add("no-anim"));
    g.style.transform = `translate(${m.x}px, ${m.y}px)`;
    g.style.width = `${m.w}px`;
    g.style.height = "2px";
    // The line comes from the section it rests under; with no such section it draws from its middle.
    const h = home();
    k.style.transform = h ? `translate(${h.x}px, ${h.y}px)` : `translate(${m.x + m.w / 2}px, ${m.inkY}px)`;
    k.style.width = h ? `${h.w}px` : "0px";
    void g.offsetWidth; // apply the start before the transition comes back
    [g, k].forEach((e) => e.classList.remove("no-anim"));
    g.classList.add("is-in");
    [g.style.transform, g.style.width, g.style.height, k.style.transform, k.style.width] = end;
    m.panel.classList.add("is-in");
    tIn.current = setTimeout(endIntro, IN_MS + 80);
  };

  const endOutro = () => {
    clearTimeout(tOut.current);
    const item = closing.current;
    if (!item) return;
    closing.current = null;
    item.classList.remove("is-closing");
    const g = gl.current;
    const k = ink.current;
    if (!g || !k) return;
    g.classList.add("no-anim");
    g.classList.remove("is-open", "is-out");
    void g.offsetWidth;
    g.classList.remove("no-anim");
    rest(false); // the line goes home last, or fades
  };
  // Closing: the panel stays drawn (`is-closing`, ia-topnav.css) while the
  // surface goes back into the line. False when there is nothing to close.
  const outro = (pid) => {
    endIntro();
    const g = gl.current;
    const bar = g && g.closest(".navbar");
    const item = bar ? bar.querySelector(`.ia-tn[data-tn="${pid}"]`) : null;
    if (!item) return false;
    item.classList.add("is-closing"); // first: a hidden panel has no size to measure
    const m = measure(pid);
    if (!m) {
      item.classList.remove("is-closing");
      return false;
    }
    closing.current = item;
    [gl2.current, above.current, below.current].forEach((e) => e && e.classList.remove("is-open"));
    g.classList.add("is-out");
    g.style.transform = `translate(${m.x}px, ${m.y}px)`;
    g.style.width = `${m.w}px`;
    g.style.height = "2px";
    tOut.current = setTimeout(endOutro, OUT_MS + 30);
    return true;
  };

  useIsomorphicLayoutEffect(() => {
    // Opening from closed: the line opens into the panel. Switching: glide.
    // Closing: back into the line. With less motion, all three are instant.
    endOutro();
    const prev = last.current;
    last.current = id;
    const move = !still();
    if (!(move && !id && prev && outro(prev))) place(!wasOpen.current);
    if (move && id && !wasOpen.current) intro();
    wasOpen.current = !!id;
    surface = id ? place : null;
    return () => {
      surface = null;
    };
  }, [id]);

  useEffect(
    () => () => {
      clearTimeout(tIn.current);
      clearTimeout(tOut.current);
    },
    [],
  );

  // The page changed with no panel open (a link in the text, a search
  // result): the line glides to the new section. With a panel open, it goes
  // there once the panel has closed (endOutro).
  useIsomorphicLayoutEffect(() => {
    if (!desk.get() && !closing.current) rest(false);
  }, [pathname]);

  // The labels moved (the window changed size, the fonts arrived): the line
  // at rest follows at once.
  useEffect(() => {
    const again = () => {
      if (!desk.get() && !closing.current) rest(true);
    };
    window.addEventListener("resize", again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    return () => window.removeEventListener("resize", again);
  }, []);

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
      <span ref={surf} className="ia-tn-surf" aria-hidden="true">
        <span ref={gl} className="ia-tn-gl" />
        <span ref={gl2} className="ia-tn-gl2" />
        <span ref={above} className="ia-tn-fil ia-tn-fil--a" />
        <span ref={below} className="ia-tn-fil ia-tn-fil--b" />
      </span>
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
