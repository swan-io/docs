import Link from "@docusaurus/Link";
import { usePluginData } from "@docusaurus/useGlobalData";
import { Shortcut } from "@site/src/components/Lesson";
import Layout from "@theme/Layout";
import clsx from "clsx";
import React, { useEffect, useRef, useState } from "react";
import s from "./index.module.css";

// The docs homepage (DOC-1834): a hero with search, then three sections that
// mirror the top nav. Get started is the landing pad, so this page stays
// light: it points to the sections and teaches nothing itself.

const API_REFERENCE = "https://api-reference.swan.io";

// The five stops of the Get started path, in sidebar order.
const STEPS = [
  { title: "How Swan works", to: "/get-started/how-swan-works" },
  { title: "Become a partner", to: "/get-started/become-a-partner" },
  { title: "Discover the Sandbox", to: "/get-started/sandbox/choose-integration" },
  { title: "Go live", to: "/get-started/go-live/project" },
  { title: "Run your operations", to: "/get-started/partner-operations" },
];

// `tone` colours the product's drawing, arrow, and card light: four close
// tones of violet, the brand violet first.
const PRODUCTS = [
  { key: "accounts", title: "Accounts", to: "/accounts", text: "Accounts, IBANs, memberships, funding", tone: "var(--ifm-color-primary)" },
  { key: "cards", title: "Cards", to: "/cards", text: "Virtual, physical, and digital debit cards", tone: "#843dae" },
  { key: "payments", title: "Payments", to: "/payments", text: "Transfers, direct debits, card payments, and merchant acquiring", tone: "#4e47c2" },
  { key: "users", title: "Users", to: "/users", text: "Identification, consent, verification", tone: "#3859c7" },
];

// The same six rows as the "Tools and lookups" band of /build.
const TOOLS = [
  { to: "/build/tools/api-explorer", icon: "explorer", title: "API Explorer", text: "Run queries in Sandbox" },
  { to: "/build/tools/postman-collection", icon: "postman", title: "Postman collection", text: "Try the API from Postman" },
  { to: "/build/tools/mcp-servers", icon: "mcp", title: "MCP servers", text: "Schema and docs for your AI assistant" },
  { to: "/build/events/webhook-events", icon: "events", title: "Webhook events", text: "Every event and what triggers it" },
  { to: "/build/errors-rejections", icon: "errors", title: "Errors and rejections", text: "Typed rejections and GraphQL errors" },
  { to: "/build/integration-checklist", icon: "checklist", title: "Integration checklist", text: "Main recommendations in one list" },
];

// The title, one word at a time: the words rise in turn when the page opens.
// The last word, "build?", is written in the hero, with its underline.
const TITLE_WORDS = ["What", "would", "you", "like", "to"];

const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One beat of the entrance, in seconds: the same value as --m-gap in
// index.module.css (0.07 s at the quick pace, --m-k: 0.5).
const BEAT = 0.035;

// What the search field types out, one word each time its cue comes.
const SEARCH_WORDS = ["country coverage", "onboarding", "merchant payments", "webhook events", "SEPA Direct Debit"];

const ICONS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  external: (
    <>
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </>
  ),
  reference: (
    <>
      <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
      <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
    </>
  ),
};

function Icon({ name, end }) {
  return (
    <svg className={clsx(s.icon, end && s.iconEnd)} viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const Arrow = () => (
  <span className={s.arrow} aria-hidden="true">
    →
  </span>
);

// One small drawing per product. It moves when its card is pointed at.
const DRAWINGS = {
  accounts: (
    <>
      <rect className={s.vgCard} x="30" y="14" width="140" height="92" rx="10" />
      <circle className={s.vgBrand} cx="50" cy="34" r="8" />
      <rect className={s.vgInk} x="64" y="28" width="44" height="5" rx="2.5" />
      <rect className={s.vgSoft} x="64" y="37" width="26" height="4" rx="2" />
      <g className={s.vgSoft}>
        <rect x="42" y="56" width="20" height="5" rx="2.5" />
        <rect x="67" y="56" width="20" height="5" rx="2.5" />
        <rect x="92" y="56" width="20" height="5" rx="2.5" />
        <rect x="117" y="56" width="20" height="5" rx="2.5" />
        <rect x="142" y="56" width="12" height="5" rx="2.5" />
      </g>
      <g className={s.vgBars}>
        <rect x="42" y="84" width="8" height="10" rx="2" />
        <rect x="55" y="79" width="8" height="15" rx="2" />
        <rect x="68" y="82" width="8" height="12" rx="2" />
        <rect x="81" y="74" width="8" height="20" rx="2" />
        <rect x="94" y="70" width="8" height="24" rx="2" />
      </g>
      <path className={s.vgLine} pathLength="1" d="M116 90c8-2 10-12 18-12s8 6 14 2 6-8 10-9" />
    </>
  ),
  cards: (
    <>
      <g className={s.vgBack}>
        <rect className={s.vgCard} x="62" y="20" width="104" height="66" rx="9" />
        <rect className={s.vgSoft} x="138" y="30" width="18" height="5" rx="2.5" />
      </g>
      <g className={s.vgFront}>
        <rect className={s.vgBrand} x="36" y="34" width="104" height="66" rx="9" />
        <path className={s.vgSheen} d="M36 80 140 42v49a9 9 0 0 1-9 9H45a9 9 0 0 1-9-9z" />
        <rect className={s.vgWhite} x="46" y="46" width="17" height="13" rx="3" />
        <path className={s.vgWave} d="M70 47q4 5.5 0 11M75 44q7 8.5 0 17" />
        <g className={s.vgWhite}>
          <rect x="46" y="78" width="15" height="4" rx="2" />
          <rect x="65" y="78" width="15" height="4" rx="2" />
          <rect x="84" y="78" width="15" height="4" rx="2" />
        </g>
        <circle className={s.vgWhite} cx="116" cy="84" r="6" opacity=".5" />
        <circle className={s.vgWhite} cx="124" cy="84" r="6" opacity=".85" />
      </g>
    </>
  ),
  payments: (
    <>
      <circle className={s.vgCard} cx="44" cy="60" r="20" />
      <path className={s.vgInkStroke} d="M36.5 67v-8m5 8v-8m5 8v-8m5 8v-8M34 70h20M44 50l10 6H34z" />
      <circle className={s.vgBrand} cx="156" cy="60" r="20" />
      <path className={s.vgWhiteStroke} d="M147.5 60.5l6 6 10.5-11.5" />
      <path className={s.vgFlow} d="M70 52h52" />
      <path className={s.vgBrandStroke} d="M118 46l6 6-6 6" />
      <path className={s.vgFlow} d="M130 70H78" />
      <path className={s.vgBrandStroke} d="M82 64l-6 6 6 6" />
      <circle className={s.vgCoin} cx="70" cy="52" r="4.5" />
    </>
  ),
  users: (
    <>
      <path className={s.vgBrandStroke} d="M66 34V24h10M124 24h10v10M134 86v10h-10M76 96H66V86" />
      <circle className={s.vgSoftFill} cx="100" cy="50" r="11" />
      <path className={s.vgSoftFill} d="M80 87c0-12 9-19 20-19s20 7 20 19z" />
      <rect className={s.vgScan} x="70" y="30" width="60" height="2" rx="1" />
      <g className={s.vgBadge}>
        <circle className={s.vgBrand} cx="136" cy="92" r="12" />
        <path className={s.vgCheck} pathLength="1" d="M130 92l4.5 4.5 8-9" />
      </g>
    </>
  ),
};

function Drawing({ name }) {
  return (
    <span className={s.drawing} aria-hidden="true">
      <svg viewBox="0 0 200 120">{DRAWINGS[name]}</svg>
    </span>
  );
}

// A soft light follows the pointer on the hero, the Get started card, and the
// dark band. The light is a layer of its own and only its transform changes,
// so a move restyles and repaints nothing else (see .light in the styles).
function Light() {
  return (
    <span className={s.light} aria-hidden="true">
      <i />
    </span>
  );
}
function trackPointer(e) {
  const el = e.currentTarget;
  const light = el.querySelector(`:scope > .${s.light} > i`);
  if (!light) return;
  const box = el.getBoundingClientRect();
  light.style.transform = `translate3d(${e.clientX - box.left}px, ${e.clientY - box.top}px, 0)`;
}

// The search field is a button: it opens the site's own search window, the
// one behind the navbar's search button, so there is one search to maintain.
function SearchField({ hint }) {
  const [typed, setTyped] = useState(null);
  const [keys, setKeys] = useState("⌘ K");
  const held = useRef(false);

  useEffect(() => {
    if (!/Mac|iPhone|iPod|iPad/i.test(navigator.platform)) setKeys("Ctrl K");
  }, []);

  // Type one real page name in the field, then put the label back. The
  // page's conductor (useConductor) calls this through `hint` when the cue
  // comes; it does nothing while a word is being typed or while the pointer
  // is on the field.
  useEffect(() => {
    if (!hint) return undefined;
    let timer;
    let word = 0;
    let busy = false;
    hint.current = () => {
      if (busy || held.current) return;
      busy = true;
      const text = SEARCH_WORDS[word];
      word = (word + 1) % SEARCH_WORDS.length;
      const erase = (n) => {
        if (n > 0) {
          setTyped(text.slice(0, n));
          timer = setTimeout(() => erase(n - 1), 22);
        } else {
          setTyped(null);
          busy = false;
        }
      };
      const type = (n) => {
        setTyped(text.slice(0, n));
        timer = n < text.length ? setTimeout(() => type(n + 1), 50) : setTimeout(() => erase(text.length - 1), 1300);
      };
      type(1);
    };
    return () => {
      clearTimeout(timer);
      hint.current = null;
    };
  }, [hint]);

  const open = () => {
    const button = document.querySelector(".DocSearch-Button");
    if (button) button.click();
  };

  // Type anywhere on the page: the search window opens with what was typed.
  // The window loads on demand, so the letters typed while it loads are kept
  // and handed to its field as soon as the field exists.
  useEffect(() => {
    let kept = "";
    let poll;
    const hand = () => {
      const input = document.querySelector(".DocSearch-Input");
      if (!input) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, kept);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      kept = "";
      return true;
    };
    const onKey = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === "/") return;
      if (!kept && e.key === " ") return;
      const el = e.target;
      if (el instanceof Element && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (!kept && document.querySelector(".DocSearch-Modal")) return;
      const button = document.querySelector(".DocSearch-Button");
      if (!button) return;
      e.preventDefault();
      if (kept) {
        kept += e.key;
        return;
      }
      kept = e.key;
      button.click();
      let tries = 0;
      clearInterval(poll);
      poll = setInterval(() => {
        tries += 1;
        if (hand() || tries > 100) {
          clearInterval(poll);
          kept = "";
        }
      }, 50);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearInterval(poll);
    };
  }, []);

  return (
    <button
      className={s.search}
      type="button"
      onClick={open}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
      aria-label="Search Swan documentation"
    >
      {/* the light that goes around the field */}
      <span className={s.ring} aria-hidden="true">
        <i />
      </span>
      <Icon name="search" />
      <span className={s.searchText}>
        {typed === null ? (
          "Search Swan documentation"
        ) : (
          <>
            Search <i>{typed}</i>
          </>
        )}
      </span>
      <kbd>{keys}</kbd>
    </button>
  );
}

function Hero({ hint }) {
  const ref = useRef(null);
  const home = usePluginData("ia-home");
  const release = home && home.latestRelease;

  // A hero out of view stops moving: nothing is animated that nobody sees.
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const watcher = new IntersectionObserver(([entry]) => el.classList.toggle(s.paused, !entry.isIntersecting));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return (
    <section className={s.hero} ref={ref} onPointerMove={trackPointer}>
      <div className={s.mesh} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <Light />
      <h1>
        {TITLE_WORDS.map((word, i) => (
          <React.Fragment key={word}>
            <span className={s.word} style={{ "--i": i }}>
              {word}
            </span>{" "}
          </React.Fragment>
        ))}
        <span className={s.word} style={{ "--i": TITLE_WORDS.length }}>
          <span className={s.underlined}>
            build
            <svg className={s.underline} viewBox="0 0 130 14" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M3 9C30 3 78 2 127 6" />
            </svg>
          </span>
          ?
        </span>
      </h1>
      <p>Learn how Swan works, set up an integration, or find a guide for a day-to-day task.</p>
      <SearchField hint={hint} />
      <div className={s.pills}>
        <Link className={s.pill} to="/changelog">
          <i className={s.dot} aria-hidden="true" />
          <b>Changelog</b>
          {release ? <span>{release.date}</span> : null}
          <Icon name="arrow" end />
        </Link>
        <Link className={s.pill} href={API_REFERENCE}>
          <Icon name="reference" />
          <b>API Reference</b>
          <Icon name="external" end />
        </Link>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, to }) {
  return (
    <div className={s.head}>
      <div>
        {eyebrow ? <span className={s.eyebrow}>{eyebrow}</span> : null}
        <h2>
          <Link to={to}>{title}</Link>
        </h2>
      </div>
      <Link className={s.more} to={to}>
        View {title} <Arrow />
      </Link>
    </div>
  );
}

function GetStarted() {
  // The stop under the pointer or the keyboard: the rail fills up to it and
  // the stops after it go hollow. -1 is the path at rest.
  const [at, setAt] = useState(-1);

  return (
    <section className={s.start} onPointerMove={trackPointer}>
      <Light />
      <SectionHead title="Get started" to="/get-started" />
      <ol className={clsx(s.path, at >= 0 && s.lit)} style={{ "--n": STEPS.length, "--at": Math.max(0, at) }} onPointerLeave={() => setAt(-1)}>
        {STEPS.map((step, i) => (
          <li key={step.to} style={{ "--i": i }}>
            <Link
              className={clsx(s.step, at >= 0 && i > at && s.ahead, i === at && s.at)}
              to={step.to}
              onPointerEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
              onBlur={() => setAt(-1)}
            >
              <span className={s.stepDot}>{i + 1}</span>
              <span className={s.stepTitle}>{step.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Products() {
  const grid = useRef(null);
  const pointer = useRef(null);
  const frame = useRef(0);
  const lights = useRef(new WeakMap()).current;

  // The drawings play when the wave reaches them: the page's conductor
  // (useConductor) sets the class, so this component has no timer.
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Move the light of every card to the pointer, at most once a frame: the
  // light then crosses from one card border to the next, and the card under
  // the pointer leans toward it.
  const light = (e) => {
    pointer.current = { x: e.clientX, y: e.clientY };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = grid.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const lean = !lessMotion();
      // read every card's place first, then write: a read after a write would
      // make the browser lay the page out again for each card
      const cards = [...el.children];
      const places = cards.map((card) => [card.offsetLeft, card.offsetTop, card.offsetWidth, card.offsetHeight]);
      cards.forEach((card, i) => {
        const [left, top, width, height] = places[i];
        const x = pointer.current.x - box.left - left;
        const y = pointer.current.y - box.top - top;
        const at = `translate3d(${x}px, ${y}px, 0)`;
        if (!lights.has(card)) lights.set(card, card.querySelectorAll(`.${s.edge} > i, .${s.shine} > i`));
        for (const light of lights.get(card)) light.style.transform = at;
        if (lean && x >= 0 && y >= 0 && x <= width && y <= height) {
          card.style.setProperty("--rx", `${((0.5 - y / height) * 7).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${((x / width - 0.5) * 7).toFixed(2)}deg`);
        }
      });
    });
  };
  return (
    <section className={s.products}>
      <h2>Browse by product</h2>
      <div className={s.grid} ref={grid} onPointerMove={light}>
        {PRODUCTS.map((product, i) => (
          <Link className={s.card} style={{ "--i": i, "--pc": product.tone }} to={product.to} key={product.key}>
            <span className={s.edge} aria-hidden="true">
              <i />
            </span>
            <span className={s.shine} aria-hidden="true">
              <i />
            </span>
            <Drawing name={product.key} />
            <span className={s.cardHead}>
              <b>{product.title}</b>
              <Arrow />
            </span>
            <span className={s.cardText}>{product.text}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// The six icons play one after the other when the band comes into view and
// when the wave reaches it (useConductor), and each plays under the pointer
// or the keyboard.
function DeveloperResources() {
  return (
    <section className={s.dev} onPointerMove={trackPointer}>
      <Light />
      <SectionHead eyebrow="Building with the API?" title="Developer resources" to="/build" />
      <div className={s.tools}>
        {TOOLS.map((tool) => (
          <Shortcut to={tool.to} icon={tool.icon} title={tool.title} key={tool.to}>
            {tool.text}
          </Shortcut>
        ))}
      </div>
    </section>
  );
}

// The parts that start under the first screen rise in the first time they
// are reached. What is already on screen when the page opens is left alone,
// so nothing blinks, and nothing is hidden without script or with less motion.
function useReveal(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window) || lessMotion()) return undefined;
    const items = [];
    const timers = [];
    const add = (el, delay) => {
      if (!el || el.getBoundingClientRect().top < window.innerHeight - 60) return;
      el.style.setProperty("--rd", `${delay}s`);
      el.classList.add(s.reveal);
      items.push(el);
    };
    // one beat apart, like the entrance
    add(root.querySelector(`.${s.products} h2`), 0);
    root.querySelectorAll(`.${s.card}`).forEach((el, i) => add(el, (i + 1) * BEAT));
    add(root.querySelector(`.${s.dev}`), 0);
    root.querySelectorAll(`.${s.dev} .ia-side__row`).forEach((el, i) => add(el, (i + 4) * BEAT));
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          watcher.unobserve(el);
          el.classList.add(s.revealed);
          timers.push(setTimeout(() => el.classList.remove(s.reveal, s.revealed), 1600));
        }),
      { threshold: 0.2 },
    );
    items.forEach((el) => watcher.observe(el));
    return () => {
      watcher.disconnect();
      timers.forEach(clearTimeout);
      items.forEach((el) => el.classList.remove(s.reveal, s.revealed));
    };
  }, [ref]);
}

// One conductor for everything that moves by itself, so the page reads as
// one piece of motion. Once the entrance is over (index.module.css), a wave
// runs down the page every 9 seconds: the light around the search field and
// a typed page name, the Changelog dot, the light on the Get started rail,
// the four drawings left to right, the six tool icons. Then everything
// rests. Each move plays once, on its cue, by a class set here (.go, .blip,
// .playing, .toolOn). A part that is out of the window or under the pointer
// is skipped, a hidden tab skips the whole wave, and nothing starts for a
// reader who asked for less motion.
function useConductor(ref, hint) {
  useEffect(() => {
    const root = ref.current;
    if (!root || lessMotion()) return undefined;
    const timers = new Set();
    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const ring = root.querySelector(`.${s.ring}`);
    const dot = root.querySelector(`.${s.dot}`);
    const path = root.querySelector(`.${s.path}`);
    const steps = [...root.querySelectorAll(`.${s.step}`)];
    const grid = root.querySelector(`.${s.grid}`);
    const cards = [...root.querySelectorAll(`.${s.card}`)];
    const band = root.querySelector(`.${s.dev}`);
    const rows = band ? [...band.querySelectorAll(".ia-side__row")] : [];

    // play a move once: set its class, take it off when the move is over
    const once = (el, name, ms) => {
      if (!el) return;
      el.classList.remove(name);
      void el.offsetWidth;
      el.classList.add(name);
      later(() => el.classList.remove(name), ms);
    };
    const inView = (el) => {
      if (!el) return false;
      const box = el.getBoundingClientRect();
      return box.top < window.innerHeight - 40 && box.bottom > 40;
    };

    // the parts the pointer is on answer the pointer, so they sit the wave out
    const over = new Set();
    const watch = (el, onEnter) => {
      if (!el) return () => {};
      const enter = () => {
        over.add(el);
        if (onEnter) onEnter();
      };
      const leave = () => over.delete(el);
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
      };
    };
    const unwatch = [watch(grid, () => cards.forEach((card) => card.classList.remove(s.playing))), watch(band)];

    // A drawing that loops (the coin, the scan line, the dashes) finishes the
    // turn it is in before its card rests: stopped mid-move, it vanished or
    // jumped back at once.
    const rest = (card) => {
      let wait = 0;
      if (card.getAnimations) {
        card.getAnimations({ subtree: true }).forEach((anim) => {
          const t = anim.effect && anim.effect.getComputedTiming();
          if (!t || t.iterations !== Infinity || t.progress == null) return;
          anim.effect.updateTiming({ iterations: t.currentIteration + 1 });
          wait = Math.max(wait, (1 - t.progress) * t.duration);
        });
      }
      later(() => card.classList.remove(s.playing), wait + 40);
    };

    let toolsAt = 0;
    const cue = {
      search: () => {
        if (!inView(ring)) return;
        once(ring, s.go, 2500);
        if (hint.current) hint.current();
      },
      news: () => {
        if (inView(dot)) once(dot, s.go, 1300);
      },
      path: () => {
        if (!path || path.classList.contains(s.lit) || !inView(path)) return;
        once(path, s.go, 1700);
        steps.forEach((step, i) =>
          later(() => {
            if (!path.classList.contains(s.lit)) once(step, s.blip, 520);
          }, 120 + i * 300),
        );
      },
      cards: () => {
        if (over.has(grid) || !inView(grid)) return;
        cards.forEach((card, i) =>
          later(() => {
            if (over.has(grid)) return;
            card.classList.add(s.playing);
            later(() => rest(card), 1150);
          }, i * 550),
        );
      },
      tools: () => {
        if (over.has(band) || !inView(band) || Date.now() - toolsAt < 4000) return;
        toolsAt = Date.now();
        rows.forEach((row, i) => later(() => once(row, s.toolOn, 900), i * 150));
      },
    };

    const wave = () => {
      if (document.hidden) return;
      cue.search();
      later(cue.news, 1200);
      later(cue.path, 1600);
      later(cue.cards, 3000);
      later(cue.tools, 5200);
    };
    // the first wave starts when the entrance is over (the last part is in at 1.7 s)
    let loop;
    later(() => {
      wave();
      loop = setInterval(wave, 9000);
    }, 2000);

    // the tool icons also play once when the band comes into view
    let watcher;
    if (band && "IntersectionObserver" in window) {
      watcher = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          watcher.disconnect();
          later(cue.tools, 700);
        },
        { threshold: 0.5 },
      );
      watcher.observe(band);
    }

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(loop);
      if (watcher) watcher.disconnect();
      unwatch.forEach((stop) => stop());
      [ring, dot, path].forEach((el) => el && el.classList.remove(s.go));
      steps.forEach((el) => el.classList.remove(s.blip));
      cards.forEach((el) => el.classList.remove(s.playing));
      rows.forEach((el) => el.classList.remove(s.toolOn));
    };
  }, [ref, hint]);
}

export default function Home() {
  const page = useRef(null);
  const body = useRef(null);
  const hint = useRef(null);
  useReveal(body);
  useConductor(page, hint);

  return (
    <Layout description="Discover the features that power Swan. Unlock your integration's full potential with Swan's comprehensive documentation.">
      <main className={s.page} ref={page}>
        <Hero hint={hint} />
        <div className={s.body} ref={body}>
          <GetStarted />
          <Products />
          <DeveloperResources />
        </div>
      </main>
      <footer className={s.foot}>
        <span>Swan documentation</span>
        <nav aria-label="Footer">
          <Link to="/get-started/glossary">Glossary</Link>
          <Link href="https://status.swan.io/">Platform status</Link>
          <Link to="/get-started/get-help">Get help</Link>
        </nav>
      </footer>
    </Layout>
  );
}
