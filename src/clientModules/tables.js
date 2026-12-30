// Tables: the behaviour behind src/css/ia-tables.css.
//
// Every table sits in a box (.ia-table, added by src/rehype/tableBox.js).
//  1. measure()  marks each box: `data-fits` when the table fits its page (the
//                header row then follows the reader), or `data-more` = "end",
//                "start", or "both" when a wide table holds more to that side
//                (the first column then stays, and the far edge fades).
//  2. copied()   a code value in a table cell copies on click and says "Copied".
//
// With no script a wide table still scrolls in its box.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

const seen = new WeakSet();
let sizes = null;
let queued = false;
let live = false; // true once the first page is drawn: the tables are marked after React has taken the page over

// Which side of a wide table holds more.
function edge(box) {
  const max = box.scrollWidth - box.clientWidth;
  const x = Math.abs(box.scrollLeft);
  box.setAttribute("data-more", x <= 1 ? "end" : x >= max - 1 ? "start" : "both");
}

function measure(box) {
  const table = box.querySelector(":scope > table");
  // A table in a closed tab has no size yet: it is measured when its tab opens.
  if (!table || !box.clientWidth) return;
  if (table.offsetWidth <= box.clientWidth + 1) {
    box.removeAttribute("data-more");
    box.setAttribute("data-fits", "");
    return;
  }
  box.removeAttribute("data-fits");
  // No pinned column in two cases: a cell merged down its rows would slide over
  // its neighbours, and a first column wider than 40% of the box (a phone, mostly)
  // would leave no room to read the rest.
  const first = table.querySelector("tr > :first-child:not([colspan])");
  const wide = first && first.offsetWidth > box.clientWidth * 0.4;
  box.toggleAttribute("data-nopin", Boolean(wide || table.querySelector("[rowspan]")));
  edge(box);
}

function scan() {
  queued = false;
  document.querySelectorAll(".ia-table").forEach((box) => {
    if (seen.has(box)) return;
    seen.add(box);
    const table = box.querySelector(":scope > table");
    if (sizes) {
      sizes.observe(box);
      if (table) sizes.observe(table);
    }
    box.addEventListener("scroll", () => { if (box.hasAttribute("data-more")) edge(box); }, { passive: true });
    measure(box);
  });
}
function queue() {
  if (queued || !live) return;
  queued = true;
  requestAnimationFrame(scan);
}

// "Copied", above the value.
function note(el, text) {
  const r = el.getBoundingClientRect();
  const b = document.createElement("span");
  b.className = "ia-feel-bubble ia-table-bubble";
  b.setAttribute("role", "status");
  b.textContent = text;
  b.style.left = r.left + r.width / 2 + window.scrollX + "px";
  b.style.top = r.top + window.scrollY - 8 + "px";
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 1300);
}
function copied(e) {
  const code = e.target.closest && e.target.closest(".ia-table td code");
  if (!code || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  // Code inside a link opens the link. A reader selecting text by hand is left alone.
  if (code.closest("a") || !navigator.clipboard) return;
  const picked = window.getSelection && window.getSelection();
  if (picked && !picked.isCollapsed) return;
  navigator.clipboard.writeText(code.textContent).then(() => note(code, "Copied"), () => {});
}

function start() {
  if (window.ResizeObserver) {
    sizes = new ResizeObserver((entries) => {
      const boxes = new Set();
      entries.forEach((en) => { const box = en.target.closest(".ia-table"); if (box) boxes.add(box); });
      boxes.forEach(measure);
    });
  } else {
    window.addEventListener("resize", () => document.querySelectorAll(".ia-table").forEach(measure));
  }
  // a new page, or a part of one drawn late (a tab, an opened section): pick up its tables
  new MutationObserver(queue).observe(document.body, { subtree: true, childList: true });
  document.addEventListener("click", copied);
}

if (ExecutionEnvironment.canUseDOM) start();

export function onRouteDidUpdate() {
  if (!ExecutionEnvironment.canUseDOM) return;
  live = true;
  queue();
}
