// Tables: the behaviour behind src/css/ia-tables.css.
//
// Every table sits in a box (.ia-table, added by src/rehype/tableBox.js).
//  1. measure()  marks each box: `data-fits` when the table fits its page (the
//                header row then follows the reader, and a group row waits
//                under it: `--tb-head-h` is the header row's height), or `data-more` = "end",
//                "start", or "both" when a wide table holds more to that side
//                (the first column then stays, and the far edge fades).
//  2. copied()   a code value copies on click and says "Copied": in a table
//                cell, and in a paragraph or a list item of the page
//                (src/css/ia-inline-code.css).
//  3. filter()   a long table holds a filter box (added at build time by the
//                plugin): the rows that do not hold the text are hidden, the
//                count says how many are left, and the text that matched is tinted.
//                The box glides to its new height (glide()).
//
// With no script a wide table still scrolls in its box.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import { lessMotion } from "@site/src/lessMotion";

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
    // A group row (a row with its own background) waits under the header row while
    // its rows pass: the stylesheet needs the header row's height for that.
    const head = table.querySelector(":scope > thead");
    if (head && table.querySelector('tr[style*="background"]')) {
      box.style.setProperty("--tb-head-h", head.getBoundingClientRect().height + "px");
    }
    return;
  }
  box.removeAttribute("data-fits");
  box.style.removeProperty("--tb-head-h");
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
  // A value in a table cell, or straight in a paragraph or a list item of the page.
  const code = e.target.closest && e.target.closest(".ia-table td code, main p > code, main li > code");
  if (!code || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  // Code inside a link opens the link, and code inside a button or the line that
  // opens a section belongs to it. A reader selecting text by hand is left alone.
  if (code.closest("a, button, summary") || !navigator.clipboard) return;
  const picked = window.getSelection && window.getSelection();
  if (picked && !picked.isCollapsed) return;
  navigator.clipboard.writeText(code.textContent).then(() => note(code, "Copied"), () => {});
}

// ---------- the filter box of a long table ----------
// The columns keep their width while rows come and go; an empty box gives them
// back. The widths are read from the first row with one cell per column and
// held by a <colgroup>, so a header cell that spans columns changes nothing.
function lock(table, on) {
  const held = table.querySelector(":scope > colgroup[data-ia-lock]");
  if (!on) {
    if (held) held.remove();
    table.style.width = "";
    table.style.tableLayout = "";
    return;
  }
  if (held) return;
  const row = Array.from(table.rows).find((r) => !r.hidden && !r.querySelector("[colspan]"));
  if (!row) return;
  const whole = table.getBoundingClientRect().width;
  if (!whole) return; // a table in a closed tab has no size to hold
  const group = document.createElement("colgroup");
  group.setAttribute("data-ia-lock", "");
  Array.from(row.cells).forEach((cell) => {
    const col = document.createElement("col");
    col.style.width = cell.getBoundingClientRect().width + "px";
    group.appendChild(col);
  });
  table.insertBefore(group, table.firstChild);
  table.style.width = whole + "px";
  table.style.tableLayout = "fixed";
}
// The text that matched is tinted through the CSS Custom Highlight API, so the
// table's own markup is not touched. A browser without it filters without the tint.
const matches = new Map();
function paint() {
  if (typeof Highlight !== "function" || !window.CSS || !CSS.highlights) return;
  const all = [];
  matches.forEach((list, box) => { if (box.isConnected) all.push(...list); else matches.delete(box); });
  if (all.length) CSS.highlights.set("ia-table-match", new Highlight(...all));
  else CSS.highlights.delete("ia-table-match");
}
function mark(box, rows, q) {
  const list = [];
  if (q && typeof Highlight === "function") {
    rows.forEach((row) => {
      if (row.hidden) return;
      const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.nodeValue.toLowerCase();
        for (let i = text.indexOf(q); i !== -1; i = text.indexOf(q, i + q.length)) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + q.length);
          list.push(range);
        }
      }
    });
  }
  matches.set(box, list);
  paint();
}
// The box of a filtered table glides to its new height (doc pages feel, part
// 23 in ia-feel.css), so the page under it does not jump. It is clipped on
// the vertical side only while it moves: a wide table keeps its scroll.
function glide(box, from) {
  if (!box.animate || lessMotion()) return;
  box.getAnimations().forEach((a) => { if (a.id === "ia-size") a.cancel(); });
  const to = box.offsetHeight;
  if (Math.abs(to - from) < 2) return;
  const a = box.animate(
    [{ height: from + "px", overflowY: "clip" }, { height: to + "px", overflowY: "clip" }],
    { duration: 180, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" }, // --ia-feel-move, --ia-feel-ease
  );
  a.id = "ia-size";
}
function filter(input) {
  const box = input.closest(".ia-table");
  const table = box && box.querySelector(":scope > table");
  if (!table) return;
  const height = box.offsetHeight; // read before the rows change (mid-glide, where the box is now)
  // a body row holds a <td>: the header is a <thead>, or a first row of <th> cells
  const rows = Array.from(table.querySelectorAll("tr")).filter((row) => !row.closest("thead") && row.querySelector("td"));
  const q = input.value.trim().toLowerCase();
  lock(table, Boolean(q));
  let left = 0;
  rows.forEach((row) => {
    const keep = !q || row.textContent.toLowerCase().includes(q);
    row.hidden = !keep;
    if (keep) left += 1;
  });
  const count = box.querySelector(".ia-table__count");
  if (count) count.textContent = q ? `${left} of ${rows.length} rows` : `${rows.length} rows`;
  box.toggleAttribute("data-empty", !left);
  mark(box, rows, q);
  glide(box, height);
}
function typed(e) {
  const input = e.target.closest && e.target.closest(".ia-table__filter input");
  if (input) filter(input);
}
// Escape empties the box.
function pressed(e) {
  if (e.key !== "Escape") return;
  const input = e.target.closest && e.target.closest(".ia-table__filter input");
  if (!input || !input.value) return;
  input.value = "";
  filter(input);
  e.preventDefault();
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
  document.addEventListener("input", typed);
  document.addEventListener("keydown", pressed);
}

if (ExecutionEnvironment.canUseDOM) start();

export function onRouteDidUpdate() {
  if (!ExecutionEnvironment.canUseDOM) return;
  live = true;
  // the tints of the page just left go with it
  matches.clear();
  paint();
  queue();
}
