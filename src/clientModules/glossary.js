// Glossary page: the behaviour behind src/css/ia-glossary.css (the user's picks
// of 30 December 2026, round 1). The markup comes from src/rehype/glossary.js.
//
//  1. filter()    the text typed in the box and the product chip keep the terms
//                 that match (`hidden` on the rest), the count says how many are
//                 left, and the text that matched is tinted. "/" puts the caret
//                 in the box, Escape empties it.
//  2. setOrder()  "A to Z" MOVES the terms under letters, and "By topic" moves
//                 them home. Never a copy: an id stays on the one element that
//                 is on screen, so a link to a term always finds it. The page
//                 opens by topic every time (the order is not remembered: a
//                 page that reorders itself after it is drawn would move under
//                 the reader, and under a link's target).
//  3. land()      a term reached by a link is marked, with a way back to the
//                 page the reader came from. A LINK BEATS THE FILTER AND THE
//                 ORDER: if its target is not on screen, the filter is emptied,
//                 then the order goes back to topics, and the page goes there.
//  4. stuck()     the filter box lifts off the page once the page scrolls under it.
//  5. rail()      A to Z: the table of contents shows the letters.
//
// With no script the page is the whole list by topic, and every link works.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

const ROUTE = "/get-started/glossary";
const path = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const here = () => path(window.location.pathname).endsWith(ROUTE);
const page = () => document.querySelector(".theme-doc-markdown .gl");
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const plain = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const svg = (d) => `<svg class="gl-ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

const state = { q: "", area: "", order: "topic" };
const home = new WeakMap(); // a term's place by topic: its box, and its rank on the page
let left = null; // the page the reader came from, for the way back: { href, title }
let ranges = [];

function paint() {
  if (typeof Highlight !== "function" || !window.CSS || !CSS.highlights) return;
  if (ranges.length) CSS.highlights.set("ia-glossary-match", new Highlight(...ranges));
  else CSS.highlights.delete("ia-glossary-match");
}

// ---------- 1. the filter box and the product chips ----------
function filter() {
  const gl = page();
  if (!gl) return;
  const q = state.q.trim().toLowerCase();
  const on = Boolean(q || state.area);
  let shown = 0;
  let total = 0;
  ranges = [];
  gl.querySelectorAll(".gl-e").forEach((e) => {
    let keep = !state.area || e.dataset.area === state.area;
    if (keep && q) {
      keep = false;
      // the name and the definition: not the chips, not the way back
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement.closest(".gl-kind, .gl-in, .gl-back, .hash-link") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.nodeValue.toLowerCase();
        for (let i = text.indexOf(q); i !== -1; i = text.indexOf(q, i + q.length)) {
          keep = true;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + q.length);
          ranges.push(range);
        }
      }
    }
    e.hidden = !keep;
    total += 1;
    if (keep) shown += 1;
  });
  // a box with no term left goes with its terms (by topic under A to Z, a letter under a filter)
  gl.querySelectorAll(".gl-sec").forEach((s) => { s.hidden = !s.querySelector(".gl-e:not([hidden])"); });
  const count = gl.querySelector(".gl-count");
  if (count) count.textContent = on ? `${shown} of ${total} terms` : `${total} terms`;
  const none = gl.querySelector(".gl-none");
  if (none) {
    none.hidden = shown > 0;
    none.textContent = "";
    if (!shown) {
      const b = document.createElement("b");
      b.textContent = state.q.trim();
      none.append("No term matches ", b, ". Try the search in the top bar: it covers every page.");
    }
  }
  gl.querySelectorAll("[data-gl-area]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.glArea === state.area)));
  paint();
}
function setFilter(next) {
  Object.assign(state, next);
  const gl = page();
  const input = gl && gl.querySelector(".gl-filter input");
  if (input && input.value !== state.q) input.value = state.q;
  filter();
}
// The list changed under a box that is stuck: the reader is taken to its first line.
function toTop() {
  const gl = page();
  const bar = gl && gl.querySelector(".gl-bar");
  if (!bar || !bar.hasAttribute("data-stuck")) return;
  const rest = gl.querySelector(".gl-bar0").getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, Math.max(0, rest - parseFloat(getComputedStyle(bar).top || 0) + 1));
}

// ---------- 2. the order ----------
function setOrder(next) {
  const gl = page();
  const list = gl && gl.querySelector(".gl-list");
  if (!list || state.order === next) return;
  const terms = Array.from(list.querySelectorAll(".gl-e"));
  if (next === "az") {
    terms.forEach((e, i) => home.set(e, { box: e.parentNode, rank: i }));
    const sorted = terms.slice().sort((a, b) => a.dataset.sort.localeCompare(b.dataset.sort, "en", { sensitivity: "base" }));
    let letter = "";
    let box = null;
    sorted.forEach((e) => {
      if (e.dataset.letter !== letter) {
        letter = e.dataset.letter;
        const n = sorted.filter((x) => x.dataset.letter === letter).length;
        box = document.createElement("section");
        box.className = "gl-sec gl-sec--letter";
        box.dataset.letter = letter;
        box.innerHTML = `<div class="gl-sec__h"><span class="gl-sec__k">${letter}</span><span class="gl-sec__c">${n} ${n === 1 ? "term" : "terms"}</span></div>`;
        list.appendChild(box);
      }
      box.appendChild(e);
    });
  } else {
    terms
      .filter((e) => home.has(e))
      .sort((a, b) => home.get(a).rank - home.get(b).rank)
      .forEach((e) => home.get(e).box.appendChild(e));
    list.querySelectorAll(".gl-sec--letter").forEach((s) => s.remove());
  }
  state.order = next;
  gl.setAttribute("data-order", next);
  gl.querySelectorAll("[data-gl-order]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.glOrder === next)));
  filter();
  rail();
}

// ---------- 5. A to Z: the table of contents shows the letters ----------
function rail() {
  const az = here() && state.order === "az";
  const root = document.documentElement;
  if (az) root.setAttribute("data-gl-order", "az"); else root.removeAttribute("data-gl-order");
  const old = document.querySelector(".gl-toc-az");
  if (old) old.remove();
  const box = document.querySelector(".ia-rail__toc");
  const gl = page();
  if (!az || !box || !gl) return;
  const ul = document.createElement("ul");
  ul.className = "gl-toc-az";
  ul.setAttribute("aria-label", "Letters");
  gl.querySelectorAll(".gl-sec--letter").forEach((s) => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" data-gl-letter="${s.dataset.letter}" aria-label="Go to ${s.dataset.letter}">${s.dataset.letter}</button>`;
    ul.appendChild(li);
  });
  box.appendChild(ul);
}
function toLetter(letter) {
  const gl = page();
  const box = gl && gl.querySelector(`.gl-sec--letter[data-letter="${letter}"]`);
  if (!box) return;
  if (box.hidden) setFilter({ q: "", area: "" });
  const bar = gl.querySelector(".gl-bar");
  const under = parseFloat(getComputedStyle(bar).top || 0) + bar.offsetHeight + 8;
  window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY - under, behavior: reduced() ? "auto" : "smooth" });
}

// ---------- 3. landing on a term from a link ----------
function unmark() {
  document.querySelectorAll(".gl-e[data-landed]").forEach((e) => e.removeAttribute("data-landed"));
  document.querySelectorAll(".gl-back").forEach((a) => a.remove());
}
function wayBack(entry, from) {
  if (!from || !from.href) return;
  const a = document.createElement("a");
  a.className = "gl-back";
  a.href = from.href;
  a.innerHTML = `${svg('<path d="M19 12H5"></path><path d="m11 6-6 6 6 6"></path>')}<span></span>`;
  a.lastChild.textContent = from.title ? `Back to ${from.title}` : "Back";
  entry.querySelector(".gl-e__x").appendChild(a);
}
function land(id, from) {
  const gl = page();
  if (!gl) return;
  unmark();
  let target = null;
  try { target = id ? document.getElementById(decodeURIComponent(id)) : null; } catch (err) { return; }
  if (!target || !gl.contains(target)) return;
  // a link beats the filter, then the order
  const offScreen = () => target.getClientRects().length === 0;
  let moved = false;
  if (offScreen() && (state.q || state.area)) { setFilter({ q: "", area: "" }); moved = true; }
  if (offScreen() && state.order !== "topic") { setOrder("topic"); moved = true; }
  if (moved) target.scrollIntoView();
  const entry = target.closest(".gl-e");
  if (!entry) return;
  entry.setAttribute("data-landed", "");
  wayBack(entry, from);
}
// A page opened straight on a term (a new tab, a pasted address): the way back
// is the page that held the link, when it is one of ours.
function fromReferrer() {
  let ref = null;
  try { ref = document.referrer ? new URL(document.referrer) : null; } catch (err) { return Promise.resolve(null); }
  if (!ref || ref.origin !== window.location.origin || path(ref.pathname) === path(window.location.pathname)) return Promise.resolve(null);
  // a tab opened for this page has nowhere to go back to: the way back would open the page again
  if (window.history.length < 2) return Promise.resolve(null);
  return import("@generated/ia-link-previews/default/previews.json")
    .then((m) => { const map = m.default || m; const p = map[path(ref.pathname)]; return { href: ref.pathname + ref.search + ref.hash, title: p ? p.t : "" }; })
    .catch(() => null);
}

// ---------- 4. the filter box, stuck or at rest ----------
let tick = 0;
function stuck() {
  cancelAnimationFrame(tick);
  tick = requestAnimationFrame(() => {
    const gl = page();
    const bar = gl && gl.querySelector(".gl-bar");
    const rest = gl && gl.querySelector(".gl-bar0");
    if (!bar || !rest) return;
    bar.toggleAttribute("data-stuck", bar.getBoundingClientRect().top - rest.getBoundingClientRect().top > 1);
  });
}

// ---------- events ----------
function typed(e) {
  const input = e.target.closest && e.target.closest(".gl-filter input");
  if (!input) return;
  state.q = input.value;
  unmark();
  filter();
  toTop();
}
function pressed(e) {
  const gl = page();
  if (!gl) return;
  const input = gl.querySelector(".gl-filter input");
  if (e.key === "Escape" && e.target === input && input.value) {
    setFilter({ q: "" });
    e.preventDefault();
    return;
  }
  // "/" puts the caret in the box (on this page it does not open the site search: Cmd or Ctrl + K does)
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || !input) return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  if (document.querySelector(".DocSearch-Modal")) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  input.focus();
  input.select();
}
function clicked(e) {
  const t = e.target.closest && e.target.closest("[data-gl-area], [data-gl-order], [data-gl-letter], .gl-back");
  if (!t) return;
  if (t.hasAttribute("data-gl-letter")) { toLetter(t.dataset.glLetter); return; }
  if (!page()) return;
  if (t.classList.contains("gl-back")) {
    // the reader's own way back, with the place they were at
    if (plain(e) && window.history.length > 1) { e.preventDefault(); window.history.back(); }
    return;
  }
  unmark();
  if (t.hasAttribute("data-gl-area")) setFilter({ area: t.dataset.glArea });
  else setOrder(t.dataset.glOrder);
  toTop();
}

if (ExecutionEnvironment.canUseDOM) {
  document.addEventListener("input", typed);
  document.addEventListener("keydown", pressed, true);
  document.addEventListener("click", clicked);
  window.addEventListener("scroll", stuck, { passive: true });
  window.addEventListener("resize", stuck, { passive: true });
}

export function onRouteUpdate({ location, previousLocation }) {
  if (!ExecutionEnvironment.canUseDOM || !previousLocation) return;
  // the page that is left, while its title is still the tab's title
  if (location.pathname !== previousLocation.pathname) {
    left = { href: previousLocation.pathname + previousLocation.search + previousLocation.hash, title: document.title.split(" | ")[0].trim() };
  }
}

export function onRouteDidUpdate({ location, previousLocation }) {
  if (!ExecutionEnvironment.canUseDOM) return;
  const arrived = !previousLocation || location.pathname !== previousLocation.pathname;
  if (arrived) {
    // a new page: a fresh list by topic, and nothing kept from the glossary just left
    state.q = "";
    state.area = "";
    state.order = "topic";
    ranges = [];
    paint();
    rail();
  }
  if (!here() || !page()) return;
  stuck();
  const id = location.hash ? location.hash.slice(1) : "";
  if (!id) { if (!arrived) unmark(); return; }
  if (!previousLocation) fromReferrer().then((from) => land(id, from));
  else land(id, arrived ? left : null);
}
