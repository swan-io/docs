import React from "react";
import s from "@site/src/pages/index.module.css";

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

export default function Drawing({ name }) {
  return (
    <span className={s.drawing} aria-hidden="true">
      <svg viewBox="0 0 200 120">{DRAWINGS[name]}</svg>
    </span>
  );
}
