// Doc pages feel (DOC-1834): the behaviour behind src/css/ia-feel.css. One
// client module, no React: it reads the page Docusaurus has drawn and answers
// what the reader does. It never adds a node inside the React tree. A part
// that travels (the sidebar marker, the table of contents marker, the tab
// line) is a pseudo-element in the CSS, placed through custom properties set
// on its host; states are data attributes, which neither React nor the head
// manager rewrites (a class on <html> would be lost on the next page). The
// only nodes added are the two small boxes at the end of <body>: the
// "Link copied" note and the link preview.
//
// What it does, by number in ia-feel.css:
//  1. settle()      a new page fades in (onRouteDidUpdate, before the paint)
//  2. placeInk()    the sidebar marker slides to the current row
//  3. press         the pressed row takes the marker at once
//  4. placeToc()    a marker follows the section in view
//  5. sectionLink() a link to a section glides there, the heading lights up
//  6, 7. onScroll() the top bar lifts off the page; the reading line fills
//  8. placeTabs()   the line under the tabs slides to the picked tab
//  9. copied()      a heading link copies its address and says so
// 12. previews      the title and first sentence of a linked page
// 10 and 11 (press feedback, table rows) are CSS only.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

const MOVE = "0.18s"; // --ia-feel-move
const GLIDE_MS = 240;
const PREVIEW_WAIT_MS = 220;
// Links written in the text (Docusaurus gives them an empty class) and the Related links of the rail.
// A link drawn by a component (a card, a badge, a glossary term) says enough by itself.
const PREVIEW_LINKS = '.theme-doc-markdown a[href^="/"]:is(:not([class]), [class=""]), a.ia-rail__link[href^="/"]';

let root = null;
let live = false; // true once React has taken over the page the server sent
let frame = 0;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const now = () => performance.now();
const path = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const px = (v) => Math.round(v * 100) / 100 + "px";
// Write a custom property only when it changes: a write that changes nothing still restyles its host.
function put(el, name, value) {
  if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
}

// A pressed part is scaled for a moment (press feedback): its real box is its
// layout size around the centre of what is on screen.
function boxOf(el) {
  const r = el.getBoundingClientRect();
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h };
}

// ---------- 2 and 3. the sidebar marker ----------
const ink = { nav: null, link: null, movedAt: 0, menu: null, sizes: null };
let target = null; // the row that was pressed, until its page arrives
let targetTimer = 0;
let pressed = null; // { link, clicked }

function clearTarget() {
  clearTimeout(targetTimer);
  if (target) target.removeAttribute("data-ia-target");
  target = null;
  root.removeAttribute("data-ia-going");
}
function setTarget(link) {
  if (target === link) return;
  clearTarget();
  target = link;
  link.setAttribute("data-ia-target", "");
  root.setAttribute("data-ia-going", "");
  // a navigation that never ends must not leave the marker on the wrong row
  targetTimer = setTimeout(() => { clearTarget(); queue(); }, 8000);
  queue();
}
function pressable(e) {
  const link = e.target.closest && e.target.closest(".theme-doc-sidebar-container .theme-doc-sidebar-menu a.menu__link[href]");
  if (!live || !link || !plainClick(e)) return null;
  if (link.target && link.target !== "_self") return null;
  if (link.origin !== window.location.origin) return null;
  if (path(link.pathname) === path(window.location.pathname)) return null;
  return link;
}

function placeInk() {
  const nav = document.querySelector(".theme-doc-sidebar-container nav.menu");
  if (!nav) { ink.nav = ink.link = null; root.removeAttribute("data-ia-ink"); return; }
  const menu = nav.querySelector(".theme-doc-sidebar-menu");
  if (menu !== ink.menu && ink.sizes) {
    // a category that opens or closes moves the rows: follow them
    ink.sizes.disconnect();
    if (menu) ink.sizes.observe(menu);
    ink.menu = menu;
  }
  const current = nav.querySelector('a.menu__link[aria-current="page"]');
  if (target && (!target.isConnected || target === current)) clearTarget();
  const link = target || current;
  // as before, the page of a top category shows no marker
  const shown = link && link.offsetParent !== null && link.offsetHeight > 0 &&
    !link.closest(".theme-doc-sidebar-item-category-level-1 > .menu__list-item-collapsible");
  if (!shown) {
    put(nav, "--ia-ink-o", "0");
    ink.nav = nav; ink.link = null;
    root.removeAttribute("data-ia-ink");
    return;
  }
  const b = boxOf(link);
  const n = nav.getBoundingClientRect();
  const travels = ink.link && ink.link !== link && ink.link.isConnected && ink.nav === nav && !reduced();
  if (ink.link !== link) ink.movedAt = travels ? now() : 0;
  const t = travels || now() - ink.movedAt < 220 ? MOVE : "0s";
  put(nav, "--ia-ink-t", t);
  put(nav, "--ia-ink-x", px(b.left - n.left - nav.clientLeft + nav.scrollLeft));
  put(nav, "--ia-ink-w", px(b.width));
  put(nav, "--ia-ink-h", px(b.height));
  put(nav, "--ia-ink-y", px(b.top - n.top - nav.clientTop + nav.scrollTop));
  put(nav, "--ia-ink-o", "1");
  ink.nav = nav; ink.link = link;
  if (!root.hasAttribute("data-ia-ink")) root.setAttribute("data-ia-ink", "");
}

// ---------- 4. the table of contents marker ----------
const toc = { list: null, link: null };
function placeToc() {
  const list = document.querySelector(".theme-doc-toc-desktop .table-of-contents");
  if (!list) { toc.list = toc.link = null; return; }
  const link = list.querySelector(".table-of-contents__link--active");
  if (!link || link.offsetParent === null) {
    put(list, "--ia-toc-o", "0");
    toc.list = list; toc.link = null;
    return;
  }
  const b = boxOf(link);
  const l = list.getBoundingClientRect();
  const travels = toc.link && toc.link !== link && toc.link.isConnected && toc.list === list && !reduced();
  if (toc.link !== link) put(list, "--ia-toc-t", travels ? MOVE : "0s");
  put(list, "--ia-toc-h", px(b.height));
  put(list, "--ia-toc-y", px(b.top - l.top - list.clientTop));
  put(list, "--ia-toc-o", "1");
  toc.list = list; toc.link = link;
}

// ---------- 8. the line under the tabs ----------
let tabbedAt = 0;
function placeTabs() {
  const lists = document.querySelectorAll(".tabs-container > .tabs");
  for (const list of lists) {
    const on = list.querySelector(":scope > .tabs__item--active");
    if (!on || on.offsetParent === null) continue; // not drawn (a tab inside a closed tab): place it when it shows
    const x = on.offsetLeft;
    const w = on.offsetWidth;
    const key = x + ":" + w;
    if (list.dataset.iaInk === key) continue;
    const travels = list.dataset.iaInk && now() - tabbedAt < 500 && !reduced();
    list.style.setProperty("--ia-tab-t", travels ? MOVE : "0s");
    list.style.setProperty("--ia-tab-x", x + "px");
    list.style.setProperty("--ia-tab-w", w + "px");
    list.style.setProperty("--ia-tab-o", "1");
    list.dataset.iaInk = key;
  }
}

function sync() {
  frame = 0;
  if (!live) return;
  placeInk();
  placeToc();
  placeTabs();
}
function queue() {
  if (!frame) frame = requestAnimationFrame(sync);
}

// ---------- 6 and 7. the top bar and the reading line ----------
let scrolling = false;
let bar = null;
// Where the browser can tie an animation to the scroll, the CSS fills the reading line with no script.
const cssReads = ExecutionEnvironment.canUseDOM && !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
function onScroll() {
  scrolling = false;
  if (!live) return;
  const y = window.scrollY;
  const lifted = y > 8;
  if (lifted !== root.hasAttribute("data-ia-scrolled")) root.toggleAttribute("data-ia-scrolled", lifted);
  if (cssReads) return;
  // the line reads its length from the bar itself, so a scroll restyles the bar and nothing else
  if (!bar || !bar.isConnected) bar = document.querySelector(".navbar");
  if (!bar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  put(bar, "--ia-read", max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(3) : "0");
}

// ---------- 1. a new page settles in ----------
function settle(pathname) {
  if (reduced()) return;
  const el = document.querySelector('main[class*="docMainContainer"] > .container > .row') ||
    (pathname !== "/" ? document.querySelector(".main-wrapper main") : null);
  if (!el) return;
  el.removeAttribute("data-ia-in");
  void el.offsetWidth; // start the animation again when the same node is kept
  el.setAttribute("data-ia-in", "");
  const done = (e) => {
    if (e.target !== el) return;
    el.removeAttribute("data-ia-in");
    el.removeEventListener("animationend", done);
  };
  el.addEventListener("animationend", done);
}

// ---------- 5. landing on a section ----------
let fromY = null; // where the reader was when the navigation started
let gliding = 0;
function flash(el) {
  if (!el || !/^H[1-6]$/.test(el.tagName) || reduced()) return;
  el.removeAttribute("data-ia-flash");
  void el.offsetWidth;
  el.setAttribute("data-ia-flash", "");
  setTimeout(() => el.removeAttribute("data-ia-flash"), 1200);
}
function stopGlide() {
  cancelAnimationFrame(gliding);
  gliding = 0;
}
function travel(from, to, done) {
  stopGlide();
  if (Math.abs(to - from) < 2) { done(); return; }
  window.scrollTo(0, from);
  let t0 = 0;
  const step = (t) => {
    if (!t0) t0 = t;
    const k = Math.min(1, (t - t0) / GLIDE_MS);
    window.scrollTo(0, from + (to - from) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) gliding = requestAnimationFrame(step);
    else { gliding = 0; done(); }
  };
  gliding = requestAnimationFrame(step);
}
// A link of the router to a section of this page: Docusaurus has just jumped
// there (before the paint). Go back to where the reader was and travel.
function glide(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const to = window.scrollY;
  if (reduced() || fromY == null) { flash(el); return; }
  travel(fromY, to, () => flash(el));
}
// A plain "#section" link is the browser's own jump, done before any hook
// runs. Take the click over when the section is drawn: travel there, then
// hand the address to the browser, so the router and the fixes that follow it
// (tabs, diagrams, old anchors) see the change they always saw. A section
// that is not drawn (inside a closed tab) keeps the browser's jump.
function sectionLink(e) {
  if (!live || e.defaultPrevented || !plainClick(e) || reduced()) return;
  const a = e.target.closest && e.target.closest('.main-wrapper a[href^="#"]');
  if (!a || (a.target && a.target !== "_self")) return;
  const hash = a.getAttribute("href");
  let el = null;
  try { el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; } catch (err) { return; }
  if (!el || !el.getClientRects().length) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const margin = parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
  const to = Math.max(0, Math.min(max, el.getBoundingClientRect().top + window.scrollY - margin));
  e.preventDefault();
  travel(window.scrollY, to, () => {
    if (window.location.hash !== hash) window.location.hash = hash; // the route hook lights the heading up
    else flash(el);
  });
}

// ---------- 9. a heading link copies its address ----------
function note(el, text) {
  const r = el.getBoundingClientRect();
  const b = document.createElement("span");
  b.className = "ia-feel-bubble";
  b.setAttribute("role", "status");
  b.textContent = text;
  b.style.left = r.right + window.scrollX + 8 + "px";
  b.style.top = r.top + window.scrollY + r.height / 2 + "px";
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 1300);
}
function copied(e) {
  const a = e.target.closest && e.target.closest(".theme-doc-markdown a.hash-link");
  if (!a || !plainClick(e) || !navigator.clipboard) return;
  const url = window.location.origin + window.location.pathname + window.location.search + a.getAttribute("href");
  navigator.clipboard.writeText(url).then(() => note(a, "Link copied"), () => {});
}

// ---------- 12. link previews ----------
const preview = { data: null, loading: null, card: null, link: null, timer: 0 };
function loadPreviews() {
  if (!preview.loading) {
    preview.loading = import("@generated/ia-link-previews/default/previews.json")
      .then((m) => { preview.data = m.default || m; })
      .catch(() => { preview.data = {}; });
  }
  return preview.loading;
}
function hidePreview() {
  clearTimeout(preview.timer);
  preview.link = null;
  if (preview.card) preview.card.removeAttribute("data-on");
}
function showPreview(a) {
  const page = preview.data && preview.data[path(a.pathname)];
  if (!page || preview.link !== a || !a.isConnected || !a.matches(":hover")) return;
  if (!preview.card) {
    const c = document.createElement("div");
    c.className = "ia-feel-card";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<span class="ia-feel-card__k"></span><span class="ia-feel-card__t"></span><span class="ia-feel-card__d"></span>';
    document.body.appendChild(c);
    preview.card = c;
  }
  const c = preview.card;
  c.children[0].textContent = page.k || "Page";
  c.children[1].textContent = page.t;
  c.children[2].textContent = page.d;
  const r = a.getBoundingClientRect();
  const width = Math.min(320, window.innerWidth - 24);
  const up = r.bottom + 150 > window.innerHeight;
  c.removeAttribute("data-on");
  if (up) c.setAttribute("data-up", ""); else c.removeAttribute("data-up");
  c.style.left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12)) + window.scrollX + "px";
  c.style.top = (up ? r.top - 8 : r.bottom + 8) + window.scrollY + "px";
  void c.offsetWidth;
  c.setAttribute("data-on", "");
}
function overLink(e) {
  const a = e.target.closest && e.target.closest(PREVIEW_LINKS);
  if (!a || a === preview.link) return;
  hidePreview();
  if (path(a.pathname) === path(window.location.pathname)) return; // a section of this page
  preview.link = a;
  preview.timer = setTimeout(() => loadPreviews().then(() => showPreview(a)), PREVIEW_WAIT_MS);
}
function outLink(e) {
  const a = e.target.closest && e.target.closest(PREVIEW_LINKS);
  if (a && a === preview.link && !a.contains(e.relatedTarget)) hidePreview();
}

// ---------- start ----------
function start() {
  root = document.documentElement;
  root.setAttribute("data-ia-feel", "");

  // the page changed under us (a new page, a tab, a section in view, a category): place the markers again
  new MutationObserver(queue).observe(document.body, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "aria-current"],
  });
  if (window.ResizeObserver) ink.sizes = new ResizeObserver(queue);
  window.addEventListener("resize", () => { queue(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  window.addEventListener("load", () => { queue(); onScroll(); });

  window.addEventListener("scroll", () => {
    if (preview.link) hidePreview();
    if (scrolling) return;
    scrolling = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });
  // the reader takes over: a glide never fights the wheel, a finger, or a key
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) => {
    window.addEventListener(type, () => { if (gliding) stopGlide(); }, { passive: true });
  });

  // 3. the row answers on press
  document.addEventListener("pointerdown", (e) => {
    const link = pressable(e);
    if (!link) return;
    pressed = { link, clicked: false };
    setTarget(link);
  });
  const release = () => {
    const p = pressed;
    if (!p) return;
    // the click, when there is one, comes right after the release
    setTimeout(() => {
      if (pressed === p) pressed = null;
      if (!p.clicked && target === p.link) { clearTarget(); queue(); }
    }, 60);
  };
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", release);
  document.addEventListener("click", (e) => {
    const link = pressable(e);
    if (link) {
      if (pressed && pressed.link === link) pressed.clicked = true;
      setTarget(link); // also a click from the keyboard
    }
    if (e.target.closest && e.target.closest('.tabs-container [role="tab"]')) {
      tabbedAt = now();
      root.setAttribute("data-ia-tabbed", "");
    }
    copied(e);
    sectionLink(e);
    if (preview.link) hidePreview();
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest('.tabs-container [role="tab"]')) tabbedAt = now();
  }, true);

  // 12. link previews, where there is a pointer that can rest
  if (window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("mouseover", overLink);
    document.addEventListener("mouseout", outLink);
  }
}

if (ExecutionEnvironment.canUseDOM) start();

export function onRouteUpdate({ location, previousLocation }) {
  if (!root || !previousLocation) return;
  fromY = window.scrollY;
  stopGlide();
  hidePreview();
}

// Called after the new page is drawn and Docusaurus has set the scroll, before the paint.
export function onRouteDidUpdate({ location, previousLocation }) {
  if (!root) return;
  live = true;
  const id = location.hash ? decodeURIComponent(location.hash.slice(1)) : "";
  if (!previousLocation) {
    if (id) setTimeout(() => flash(document.getElementById(id)), 400);
  } else if (location.pathname !== previousLocation.pathname) {
    clearTarget();
    settle(location.pathname);
    if (id) flash(document.getElementById(id));
  } else if (id) {
    glide(id);
  }
  fromY = null;
  onScroll();
  sync();
}
