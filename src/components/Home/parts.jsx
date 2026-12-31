import Link from "@docusaurus/Link";
import clsx from "clsx";
import React from "react";
import s from "@site/src/pages/index.module.css";

// What several parts of the homepage draw: its icons, the arrow, the light under
// the pointer, and the head of a section. The styles of every part are in
// src/pages/index.module.css.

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

export function Icon({ name, end }) {
  return (
    <svg className={clsx(s.icon, end && s.iconEnd)} viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export const Arrow = () => (
  <span className={s.arrow} aria-hidden="true">
    →
  </span>
);

// A soft light follows the pointer on the hero, the Get started card, and the
// dark band. The light is a layer of its own and only its transform changes,
// so a move restyles and repaints nothing else (see .light in the styles).
export function Light() {
  return (
    <span className={s.light} aria-hidden="true">
      <i />
    </span>
  );
}
export function trackPointer(e) {
  const el = e.currentTarget;
  const light = el.querySelector(`:scope > .${s.light} > i`);
  if (!light) return;
  const box = el.getBoundingClientRect();
  light.style.transform = `translate3d(${e.clientX - box.left}px, ${e.clientY - box.top}px, 0)`;
}

export function SectionHead({ eyebrow, title, to }) {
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
