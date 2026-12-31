import { useEffect } from "react";
import { lessMotion } from "@site/src/lessMotion";
import s from "@site/src/pages/index.module.css";

// The motion of the homepage: what rises in as the reader scrolls, and the wave.

// One beat of the entrance, in seconds: the same value as --m-gap in
// index.module.css (0.07 s at the quick pace, --m-k: 0.5).
const BEAT = 0.035;

// The parts that start under the first screen rise in the first time they
// are reached. What is already on screen when the page opens is left alone,
// so nothing blinks, and nothing is hidden without script or with less motion.
export function useReveal(ref) {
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
export function useConductor(ref, hint) {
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
