import Link from "@docusaurus/Link";
import React, { useEffect, useRef } from "react";
import { lessMotion } from "@site/src/lessMotion";
import s from "@site/src/pages/index.module.css";
import Drawing from "./Drawing";
import { Arrow } from "./parts";

// `tone` colours the product's drawing, arrow, and card light: four close
// tones of violet, the brand violet first.
const PRODUCTS = [
  { key: "accounts", title: "Accounts", to: "/accounts", text: "Accounts, IBANs, memberships, funding", tone: "var(--ifm-color-primary)" },
  { key: "cards", title: "Cards", to: "/cards", text: "Virtual, physical, and digital debit cards", tone: "#843dae" },
  { key: "payments", title: "Payments", to: "/payments", text: "Transfers, direct debits, card payments, and merchant acquiring", tone: "#4e47c2" },
  { key: "users", title: "Users", to: "/users", text: "Identification, consent, verification", tone: "#3859c7" },
];

export default function Products() {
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
