// Doc pages feel (DOC-1834): the behaviour behind src/css/ia-feel.css. One
// client module, no React: it reads the page Docusaurus has drawn and answers
// what the reader does. It never adds a node inside the React tree. A part
// that travels (the sidebar marker, the table of contents marker, the tab
// line, the tint under the pointer) is a pseudo-element in the CSS, placed
// through custom properties set on its host; states are data attributes, which
// neither React nor the head manager rewrites (a class on <html> would be lost
// on the next page). The only nodes added sit at the end of <body>: the
// "Link copied" note, the link preview, the larger view of a picture, and the
// copy of the search window that fades out.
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
//
// Round 2 (seamless, picked 30 December 2026):
// 13. settle()      the new page comes from the side the reader went to
// 15. deal()        the rows of a new sidebar rise in, one after the other
// 16. follow()      the sidebar scrolls to the row of the page that opened
// 17. startWait()   on a slow connection the page that leaves steps back
// 18. searchIn()    the search window opens from its button, and goes back
// 20. openZoom()    a picture opens larger, from its place
// 21. deal()        the rows of a sidebar folder that opens rise in
// 22. beforeTab()   the page under a tab group glides to its new place
// 25. placeHover()  one tint follows the pointer down the sidebar
// 14 lives in the top bar (src/components/topnav), 19 and 24 in the diagram
// (src/theme/Mermaid), and 23 in tables.js. 26 (the focus ring) is CSS only.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

const MOVE = "0.18s"; // --ia-feel-move
const EASE = "cubic-bezier(0.3, 0.7, 0.2, 1)"; // --ia-feel-ease
const GLIDE_MS = 240;
const PREVIEW_WAIT_MS = 220;
const WAIT_MS = 200; // a page that takes longer than this says it is coming (the theme's own threshold)
// Links written in the text (Docusaurus gives them an empty class) and the Related links of the rail.
// A link drawn by a component (a card, a badge, a glossary term) says enough by itself.
const PREVIEW_LINKS = '.theme-doc-markdown a[href^="/"]:is(:not([class]), [class=""]), a.ia-rail__link[href^="/"]';
const SIDEBAR = ".theme-doc-sidebar-container nav.menu";
const CURRENT = 'a.menu__link[aria-current="page"]';
const PICTURES = ".theme-doc-markdown img";
const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';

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
  const nav = document.querySelector(SIDEBAR);
  if (!nav) { ink.nav = ink.link = null; root.removeAttribute("data-ia-ink"); return; }
  const menu = nav.querySelector(".theme-doc-sidebar-menu");
  if (menu !== ink.menu && ink.sizes) {
    // a category that opens or closes moves the rows: follow them
    ink.sizes.disconnect();
    if (menu) ink.sizes.observe(menu);
    ink.menu = menu;
  }
  const current = nav.querySelector(CURRENT);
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

// ---------- 25. one tint follows the pointer down the sidebar ----------
// The tint is a second block behind the rows (nav::after). The rows give up
// their own hover background only once this module runs (html[data-ia-hov]).
const hov = { row: null, nav: null, off: 0 };
function placeHover(travels) {
  const nav = hov.nav;
  if (!nav) return;
  const row = hov.row;
  // no tint on the row that holds the marker (as before, the marker says enough),
  // nor on a section title (as before, a title has no hover background)
  const shown = row && row.isConnected && row.offsetParent !== null && nav.isConnected &&
    !(ink.link && row.contains(ink.link)) &&
    !row.matches(".theme-doc-sidebar-item-category-level-1 > .menu__list-item-collapsible");
  if (!shown) {
    if (nav.isConnected) put(nav, "--ia-hov-o", "0");
    if (!row || !row.isConnected || !nav.isConnected) hov.row = hov.nav = null;
    return;
  }
  const b = boxOf(row);
  const n = nav.getBoundingClientRect();
  const was = nav.style.getPropertyValue("--ia-hov-o") === "1";
  put(nav, "--ia-hov-t", travels && was && !reduced() ? "0.14s" : "0s");
  put(nav, "--ia-hov-x", px(b.left - n.left - nav.clientLeft + nav.scrollLeft));
  put(nav, "--ia-hov-w", px(b.width));
  put(nav, "--ia-hov-h", px(b.height));
  put(nav, "--ia-hov-y", px(b.top - n.top - nav.clientTop + nav.scrollTop));
  put(nav, "--ia-hov-o", "1");
}
function overRow(e) {
  const hit = e.target.closest && e.target.closest(".theme-doc-sidebar-container .theme-doc-sidebar-menu :is(.menu__list-item-collapsible, a.menu__link)");
  // a folder's row is the link and its plus sign
  const row = hit ? hit.closest(".menu__list-item-collapsible") || hit : null;
  clearTimeout(hov.off);
  if (!row) {
    // rows have a gap between them: the tint waits there, so it glides to the next row
    if (hov.row) hov.off = setTimeout(() => { hov.row = null; placeHover(false); }, 80);
    return;
  }
  if (row === hov.row) return;
  const nav = row.closest("nav.menu");
  if (hov.nav && hov.nav !== nav && hov.nav.isConnected) put(hov.nav, "--ia-hov-o", "0");
  hov.row = row;
  hov.nav = nav;
  placeHover(true);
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

// ---------- 22. tabs: the page below glides to its new place ----------
// A box that changed height plays the change over 0.18 s, so what follows it
// does not jump. The box is clipped while it moves, on the vertical side only.
function sizeGlide(box, from) {
  if (!box.isConnected || !box.animate) return;
  box.getAnimations().forEach((a) => { if (a.id === "ia-size") a.cancel(); });
  const to = box.offsetHeight;
  if (Math.abs(to - from) < 2) return;
  const a = box.animate(
    [{ height: from + "px", overflowY: "clip" }, { height: to + "px", overflowY: "clip" }],
    { duration: 180, easing: EASE },
  );
  a.id = "ia-size";
}
// The press on a tab comes before React swaps the panel: read the heights now,
// and play the change once the new panel is drawn (the next frame, before the
// paint). Tabs that share a choice change together: a group above the pressed
// tab is left alone, because the theme holds the pressed tab in place by
// scrolling, and a glide there would move it.
function beforeTab(tab) {
  tabbedAt = now();
  if (reduced()) return;
  const own = tab.closest(".tabs-container");
  if (!own) return;
  const held = [];
  document.querySelectorAll(".tabs-container").forEach((group) => {
    if (group !== own && (own.contains(group) || !(own.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING))) return;
    const panels = group.querySelector(":scope > div");
    if (panels && panels.offsetParent !== null) held.push([panels, panels.offsetHeight]);
  });
  requestAnimationFrame(() => held.forEach(([panels, h]) => sizeGlide(panels, h)));
}

function sync() {
  frame = 0;
  if (!live) return;
  placeInk();
  placeToc();
  placeTabs();
  if (hov.nav) placeHover(false); // the rows moved (a folder, a new page): the tint stays on its row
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

// ---------- 1 and 13. a new page settles in, from the side the reader went to ----------
// `up`: the page that opened sits above the one that was left, in the same
// sidebar. It then comes down; any other page rises, as before.
// Picked on 30 December 2026 (round 3, "out and in", one after the other): a
// copy of the page that is left slides away first, the way the reader went,
// then the new page comes in from the other side. The two never overlap, so
// a page change takes about 0.39 s in all (0.16 s out, then 0.24 s in).
const OUT_MS = 160;
const IN_MS = 240;
const IN_FAR = 16; // px the new page travels
const OUT_FAR = 12; // px the old page travels
const PAGE = 'main[class*="docMainContainer"] > .container > .row';
let ghost = null; // { node, box }: the page that is left, copied at the press
function keep(row) {
  const node = row.cloneNode(true);
  // a frame in the copy would load its page again: an empty box of its size stands in
  const frames = row.querySelectorAll("iframe, video");
  node.querySelectorAll("iframe, video").forEach((f, i) => {
    const box = document.createElement("div");
    box.style.height = px(frames[i] ? frames[i].offsetHeight : 0);
    f.replaceWith(box);
  });
  return { node, box: row.getBoundingClientRect() };
}
// Plays the copy's exit over the new page, which waits (see settle). Returns
// how long the new page waits, in ms: 0 when there is no exit to play.
function leave(g, up, dimmed) {
  const main = document.querySelector('main[class*="docMainContainer"]');
  const n = g.node;
  if (!main || !n.animate) return 0;
  main.querySelectorAll(":scope > [data-ia-ghost]").forEach((old) => old.remove());
  n.removeAttribute("data-ia-in");
  n.setAttribute("data-ia-ghost", "");
  n.setAttribute("aria-hidden", "true");
  n.inert = true;
  n.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  Object.assign(n.style, { position: "fixed", zIndex: "1", top: px(g.box.top), left: px(g.box.left), width: px(g.box.width), margin: "0", pointerEvents: "none" });
  main.appendChild(n);
  // after a slow page (17), the page that waited was dimmed: its copy starts there
  const a = n.animate(
    [{ opacity: dimmed ? 0.4 : 1, transform: "none" }, { opacity: 0, transform: "translateY(" + (up ? OUT_FAR : -OUT_FAR) + "px)" }],
    { duration: OUT_MS, easing: "ease-in", fill: "forwards" },
  );
  a.onfinish = a.oncancel = () => n.remove();
  return OUT_MS - 10;
}
// `wait`: ms the new page stays out of sight while the old one leaves.
function settle(pathname, up, wait) {
  if (reduced()) return;
  const el = document.querySelector(PAGE) || (pathname !== "/" ? document.querySelector(".main-wrapper main") : null);
  if (!el) return;
  el.removeAttribute("data-ia-in");
  el.style.setProperty("--ia-in-y", (up ? -IN_FAR : IN_FAR) + "px");
  el.style.setProperty("--ia-in-t", IN_MS + "ms");
  el.style.setProperty("--ia-in-d", (wait || 0) + "ms");
  void el.offsetWidth; // start the animation again when the same node is kept
  el.setAttribute("data-ia-in", "");
  const done = (e) => {
    if (e.target !== el) return;
    el.removeAttribute("data-ia-in");
    // a tab panel inside the page keeps its own rise
    ["--ia-in-y", "--ia-in-t", "--ia-in-d"].forEach((name) => el.style.removeProperty(name));
    el.removeEventListener("animationend", done);
  };
  el.addEventListener("animationend", done);
}

// ---------- 15 and 21. rows that rise in, one after the other ----------
// "side": the rows in view of a sidebar that just replaced another one (a
// change of section). "fold": the rows of a folder that opens. The row that
// holds the marker stays still, so the marker is placed on a row at rest. The
// last row of a folder fades in without rising: a row that sits lower than its
// place would add to the height the theme reads to open the folder.
const rowOf = (li) => li.querySelector(":scope > .menu__list-item-collapsible, :scope > a.menu__link");
function deal(rows, kind, most) {
  if (reduced() || !rows.length) return;
  const nav = rows[0].closest("nav.menu");
  const kept = target || (nav && nav.querySelector(CURRENT));
  const dealt = [];
  rows.forEach((row, i) => {
    if (kept && row.contains(kept)) return;
    row.style.setProperty("--ia-i", String(Math.min(i, most)));
    if (kind === "fold" && i === rows.length - 1) row.style.setProperty("--ia-rise", "0px");
    row.setAttribute("data-ia-row", kind);
    dealt.push(row);
  });
  setTimeout(() => dealt.forEach((row) => {
    row.removeAttribute("data-ia-row");
    row.style.removeProperty("--ia-i");
    row.style.removeProperty("--ia-rise");
  }), 460);
}
function dealSidebar(nav) {
  const m = nav.getBoundingClientRect();
  const rows = [];
  for (const li of nav.querySelectorAll(".theme-doc-sidebar-menu li")) {
    const row = rowOf(li);
    if (!row || row.offsetParent === null) continue;
    const r = row.getBoundingClientRect();
    if (r.bottom < m.top || r.top > m.bottom) continue;
    rows.push(row);
    if (rows.length === 30) break;
  }
  deal(rows, "side", 18);
}
function dealFolder(li) {
  deal(Array.from(li.querySelectorAll(":scope > ul > li")).map(rowOf).filter(Boolean), "fold", 10);
}

// ---------- 16. the sidebar follows the reader ----------
// After a link in the text, the row of the new page can sit out of sight. The
// sidebar scrolls to it: at once when the sidebar is new, with a glide when it
// is the same one. The folder of the new page opens first (the theme animates
// its height), so the glide waits until the rows have stopped moving.
let following = 0;
let followTimer = 0;
let followUntil = 0;
function stopFollow() {
  cancelAnimationFrame(following);
  clearTimeout(followTimer);
  following = 0;
  followUntil = 0;
}
function follow(jump) {
  const nav = document.querySelector(SIDEBAR);
  const link = nav && nav.querySelector(CURRENT);
  if (!link || link.offsetParent === null) return;
  const r = link.getBoundingClientRect();
  const m = nav.getBoundingClientRect();
  if (r.top >= m.top + 24 && r.bottom <= m.bottom - 24) return;
  const from = nav.scrollTop;
  const to = Math.max(0, Math.min(nav.scrollHeight - nav.clientHeight, from + r.top - m.top - m.height / 2 + r.height / 2));
  cancelAnimationFrame(following);
  if (jump || reduced()) { nav.scrollTop = to; return; }
  let t0 = 0;
  const step = (t) => {
    if (!t0) t0 = t;
    const k = Math.min(1, (t - t0) / 260);
    nav.scrollTop = from + (to - from) * (1 - Math.pow(1 - k, 3));
    following = k < 1 && nav.isConnected ? requestAnimationFrame(step) : 0;
  };
  following = requestAnimationFrame(step);
}
function followSoon() {
  if (!followUntil) return;
  if (now() > followUntil) { followUntil = 0; return; }
  clearTimeout(followTimer);
  followTimer = setTimeout(() => { followUntil = 0; follow(false); }, 90);
}

// ---------- 17. a slow page says it is coming ----------
// The theme shows a line at the very top of the window once a page has taken
// 200 ms. Here the page that leaves steps back, and the line runs under the
// top bar (html[data-ia-wait]: "on" while it waits, "long" after 8 s, "done"
// for the last stretch).
let waitTimer = 0;
function startWait() {
  clearTimeout(waitTimer);
  root.setAttribute("data-ia-wait", "on");
  // a page that takes that long, or never arrives, must not leave the old one
  // dimmed: the line stays, the page can be read again
  waitTimer = setTimeout(() => root.setAttribute("data-ia-wait", "long"), 8000);
}
function endWait() {
  if (!/^(on|long)$/.test(root.getAttribute("data-ia-wait") || "")) return;
  clearTimeout(waitTimer);
  root.setAttribute("data-ia-wait", "done");
  waitTimer = setTimeout(() => root.removeAttribute("data-ia-wait"), 400);
}

// ---------- 18. the search window opens from its button, and goes back to it ----------
// The window is drawn by the search library and removed in one frame. Its
// opening is CSS: this only says where the button is. For the close, a copy
// of the window is kept for the 0.12 s it takes to go back.
function searchIn(box) {
  const button = document.querySelector(".navbar .DocSearch-Button");
  const modal = box.querySelector(".DocSearch-Modal");
  if (!button || !modal || button.offsetParent === null) return;
  const r = button.getBoundingClientRect();
  box.style.setProperty("--ia-search-o", px(r.left + r.width / 2 - modal.offsetLeft) + " " + px(r.top + r.height / 2 - modal.offsetTop));
}
function searchOut(box) {
  // Not on a narrow window: there the search library holds the page in place
  // for as long as a search window exists (body:has(.DocSearch-Container)),
  // and a copy that lingers would lose the reader's place in the page.
  if (reduced() || window.matchMedia("(max-width: 768px)").matches) return;
  const copy = box.cloneNode(true);
  copy.setAttribute("data-ia-out", "");
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  document.body.appendChild(copy);
  setTimeout(() => copy.remove(), 140);
}

// ---------- 20. a picture opens larger, from its place ----------
// A picture of the page that is shown smaller than it is opens as large as
// the window allows (never larger than the file). A click, Escape, or a
// scroll sends it back. The view takes the focus; the Tab key goes to its one
// button, and stays there.
let zoom = null; // { box, big, from, back }
let turned = 0; // when the view last opened or closed
function largest(img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const s = Math.min(1, (window.innerWidth - 96) / w, (window.innerHeight - 96) / h);
  return { w: w * s, h: h * s };
}
// The size a picture opens at, or null when opening it would show nothing more.
function opens(img) {
  if (!img || !img.matches(PICTURES) || !img.complete || img.closest("a, button, summary")) return null;
  const size = largest(img);
  const shown = img.getBoundingClientRect().width;
  return size && shown >= 120 && size.w >= shown * 1.2 ? size : null;
}
// The transform that puts the large picture exactly on the one in the page.
function flight(z) {
  const r = z.from.getBoundingClientRect();
  return "translate(" + px(r.left - z.big.offsetLeft) + ", " + px(r.top - z.big.offsetTop) + ") scale(" + (r.width / z.big.offsetWidth).toFixed(5) + ")";
}
function openZoom(img, size) {
  const box = document.createElement("div");
  box.className = "ia-feel-zoom";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Picture, larger view");
  box.tabIndex = -1;
  box.innerHTML = '<button type="button" class="ia-feel-zoom__close" aria-label="Close larger view">' + CLOSE_ICON + "</button>";
  const big = document.createElement("img");
  big.src = img.currentSrc || img.src;
  big.alt = img.alt || "";
  big.style.width = px(size.w);
  big.style.height = px(size.h);
  box.appendChild(big);
  document.body.appendChild(box);
  zoom = { box, big, from: img, back: document.activeElement };
  turned = now();
  box.focus({ preventScroll: true });
  if (!reduced() && big.animate) big.animate([{ transform: flight(zoom) }, { transform: "none" }], { duration: 240, easing: EASE });
}
function closeZoom(atOnce) {
  const z = zoom;
  if (!z) return;
  zoom = null;
  turned = now();
  if (z.back && z.back !== document.body && z.back.isConnected && z.back.focus) z.back.focus({ preventScroll: true });
  if (atOnce || reduced() || !z.from.isConnected || !z.big.animate) { z.box.remove(); return; }
  z.box.setAttribute("data-out", "");
  z.big.getAnimations().forEach((a) => a.cancel());
  z.big.animate([{ transform: "none" }, { transform: flight(z) }], { duration: 200, easing: EASE, fill: "forwards" });
  setTimeout(() => z.box.remove(), 200);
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

// ---------- the page changed under us ----------
// A new page, a tab, a section in view, a folder: place the markers again.
// The same records say when the search window came or went (18), and when a
// sidebar folder opened (21).
function changed(records) {
  queue();
  if (!live) return;
  for (const r of records) {
    if (r.type === "attributes") {
      const li = r.target;
      if (r.attributeName === "class" && li.tagName === "LI" && r.oldValue && r.oldValue.includes("menu__list-item--collapsed") &&
        !li.classList.contains("menu__list-item--collapsed") && li.closest(".theme-doc-sidebar-menu")) dealFolder(li);
      continue;
    }
    for (const node of r.addedNodes) {
      if (node.nodeType !== 1) continue;
      const box = node.classList.contains("DocSearch-Container") ? node : r.target === document.body ? node.querySelector(".DocSearch-Container") : null;
      if (box && !box.hasAttribute("data-ia-out")) {
        if (zoom) { zoom.back = null; closeZoom(true); } // the search takes the focus: the picture leaves
        searchIn(box);
      }
    }
    for (const node of r.removedNodes) {
      if (node.nodeType === 1 && node.classList.contains("DocSearch-Container") && !node.hasAttribute("data-ia-out")) searchOut(node);
    }
  }
}

// ---------- start ----------
function start() {
  root = document.documentElement;
  root.setAttribute("data-ia-feel", "");

  new MutationObserver(changed).observe(document.body, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "aria-current"], attributeOldValue: true,
  });
  if (window.ResizeObserver) ink.sizes = new ResizeObserver(() => { queue(); followSoon(); });
  window.addEventListener("resize", () => { queue(); onScroll(); closeZoom(true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  window.addEventListener("load", () => { queue(); onScroll(); });

  window.addEventListener("scroll", () => {
    if (preview.link) hidePreview();
    if (zoom) closeZoom();
    if (scrolling) return;
    scrolling = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });
  // the reader takes over: a glide never fights the wheel, a finger, or a key
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) => {
    window.addEventListener(type, () => {
      if (gliding) stopGlide();
      if (following || followUntil) stopFollow();
    }, { passive: true });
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
    // 20. a click anywhere sends the larger picture back. The second click
    // of a double click does nothing more than the first one did.
    const again = e.detail > 1 && now() - turned < 500;
    if (zoom || again) {
      e.preventDefault();
      e.stopPropagation();
      if (!again) closeZoom();
      return;
    }
    const link = pressable(e);
    if (link) {
      if (pressed && pressed.link === link) pressed.clicked = true;
      setTarget(link); // also a click from the keyboard
    }
    const tab = e.target.closest && e.target.closest('.tabs-container [role="tab"]');
    if (tab) {
      beforeTab(tab);
      root.setAttribute("data-ia-tabbed", "");
    }
    copied(e);
    sectionLink(e);
    if (preview.link) hidePreview();
    const size = live && plainClick(e) && !e.defaultPrevented && e.target.tagName === "IMG" ? opens(e.target) : null;
    if (size) openZoom(e.target, size);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (zoom) {
      // the larger view holds one button: the keyboard goes to it, and stays on it
      if (e.key === "Escape") closeZoom();
      else if (e.key === "Tab") zoom.box.firstChild.focus({ preventScroll: true });
      if (e.key === "Escape" || e.key === "Tab") e.preventDefault();
      return;
    }
    const tab = e.target.closest && e.target.closest('.tabs-container [role="tab"]');
    if (!tab) return;
    if (e.key === "Enter") beforeTab(tab); // the theme picks the tab on Enter
    else tabbedAt = now();
  }, true);

  // 26. The ring closes in on the part that takes the focus. The look is CSS
  // (--ia-ring says the part has the ring outside); the move is played here,
  // because a CSS animation on :focus-visible would take the place of the
  // part's own animation and start it again when the focus leaves.
  document.addEventListener("focusin", (e) => {
    const el = e.target;
    if (!live || reduced() || !el.animate || !el.matches || !el.matches(":focus-visible")) return;
    // --ia-ring: 1 for a ring outside the part (it closes in), 0 for a ring
    // inside a part that clips (it opens out to the edge), nothing for a part
    // that keeps its own focus look
    const ring = getComputedStyle(el).getPropertyValue("--ia-ring").trim();
    if (ring !== "1" && ring !== "0") return;
    const from = ring === "1"
      ? { outlineColor: "transparent", outlineOffset: "7px", boxShadow: "0 0 0 9px transparent" }
      : { outlineColor: "transparent", outlineOffset: "-7px" };
    try {
      el.animate([from, {}], { duration: 160, easing: EASE });
    } catch (err) { /* an older browser: the ring shows with no move */ }
  });

  // where there is a pointer that can rest
  if (window.matchMedia("(hover: hover)").matches) {
    // 12. link previews
    document.addEventListener("mouseover", overLink);
    document.addEventListener("mouseout", outLink);
    // 20. a picture that can open says so
    document.addEventListener("mouseover", (e) => {
      if (live && e.target.tagName === "IMG" && e.target.matches(PICTURES)) e.target.toggleAttribute("data-ia-zoom", !!opens(e.target));
    });
    // 25. the tint under the pointer
    root.setAttribute("data-ia-hov", "");
    document.addEventListener("mouseover", (e) => { if (live) overRow(e); });
    root.addEventListener("mouseleave", () => { clearTimeout(hov.off); hov.row = null; placeHover(false); });
  }
}

if (ExecutionEnvironment.canUseDOM) start();

let leaving = { nav: null, link: null }; // the sidebar and the row of the page that is being left
let slow = 0; // 17. the one timer of the wait state
let at = null; // the path of the page on display (previousLocation is the last one asked for, which may not have arrived)

export function onRouteUpdate({ location, previousLocation }) {
  if (!root || !previousLocation) return undefined;
  fromY = window.scrollY;
  stopGlide();
  stopFollow();
  hidePreview();
  closeZoom(true);
  const nav = document.querySelector(SIDEBAR);
  leaving = { nav, link: nav && nav.querySelector(CURRENT) };
  // 13. keep a copy of the page that is left: it plays the exit once the new page is there
  ghost = null;
  if (!reduced() && location.pathname !== at) {
    const row = document.querySelector(PAGE);
    if (row && row.animate) ghost = keep(row);
  }
  // 17. One timer, whatever the number of clicks. Docusaurus calls the
  // returned function once a page has loaded, but keeps only the last one it
  // was given: a second click before the page lands would leave the first
  // timer running.
  clearTimeout(slow);
  if (location.pathname === at) return undefined;
  slow = setTimeout(startWait, WAIT_MS);
  return () => clearTimeout(slow);
}

// Called after the new page is drawn and Docusaurus has set the scroll, before the paint.
export function onRouteDidUpdate({ location, previousLocation }) {
  if (!root) return;
  live = true;
  const from = at;
  at = location.pathname;
  clearTimeout(slow);
  const dimmed = /^(on)$/.test(root.getAttribute("data-ia-wait") || ""); // the page that waited had stepped back (17)
  endWait();
  const id = location.hash ? decodeURIComponent(location.hash.slice(1)) : "";
  if (!previousLocation) {
    if (id) setTimeout(() => flash(document.getElementById(id)), 400);
  } else if (location.pathname !== from) {
    const own = !!target; // the reader pressed a row of the sidebar: it stays under the pointer
    clearTarget();
    const nav = document.querySelector(SIDEBAR);
    const link = nav && nav.querySelector(CURRENT);
    const kept = !!nav && nav === leaving.nav; // the same sidebar: the page changed inside a section
    const up = !!(kept && link && leaving.link && leaving.link.isConnected &&
      (leaving.link.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_PRECEDING));
    settle(location.pathname, up, ghost ? leave(ghost, up, dimmed) : 0);
    if (nav && !kept) {
      follow(true);
      dealSidebar(nav);
    } else if (nav && !own) {
      followUntil = now() + 700;
      followSoon();
    }
    if (id) flash(document.getElementById(id));
  } else if (id) {
    glide(id);
  }
  leaving = { nav: null, link: null };
  ghost = null;
  fromY = null;
  onScroll();
  sync();
}
