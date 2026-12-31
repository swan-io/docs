import React from "react";

// DOC-1883: the icons of How Swan works, of its data model, of Become a partner, and of Country coverage. One 24-unit
// grid, drawn with the text colour.
const PATHS = {
  you: <><path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4.5h4V20"/></>,
  user: <><circle cx="12" cy="8" r="3.8"/><path d="M4.8 20c.6-4 3.4-6 7.2-6s6.6 2 7.2 6"/></>,
  swan: <><path d="m3.5 9.5 8.5-5.5 8.5 5.5z"/><path d="M6 12.5v5M10 12.5v5M14 12.5v5M18 12.5v5"/><path d="M3.5 20.5h17"/></>,
  onb: <><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h4"/><path d="m12.5 16.3 1.5 1.5 2.8-3"/></>,
  holder: <><circle cx="9.5" cy="8.5" r="3.5"/><path d="M3.5 19.5c.5-3.6 2.9-5.4 6-5.4 1.3 0 2.5.3 3.4.9"/><path d="M18 12.5l3 1.2v2.5c0 2-1.3 3.3-3 4.1-1.7-.8-3-2.1-3-4.1v-2.5z"/></>,
  account: <><path d="M17.5 8V5H6a2.5 2.5 0 0 0 0 5"/><path d="M3.5 7.5V17A2.5 2.5 0 0 0 6 19.5h14.5V10H6"/><path d="M16.5 14.7h.01"/></>,
  mem: <><circle cx="8" cy="15.5" r="4"/><path d="m11 12.7 8.5-8.5M16 7.7l2.5 2.5M13.5 10.2l1.8 1.8"/></>,
  iban: <><path d="M4.5 9h15M4.5 15h15M10.5 3.5 8.5 20.5M15.5 3.5l-2 17"/></>,
  card: <><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/></>,
  txn: <><path d="M4 8.5h14.5M15 5l3.5 3.5L15 12"/><path d="M20 15.5H5.5M9 12l-3.5 3.5L9 19"/></>,
  pay: <><path d="m21 3-7 18-4-8-8-4z"/><path d="M21 3 10 13"/></>,
  lock: <><rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18"/></>,
  ban: <><circle cx="12" cy="12" r="9"/><path d="m5.8 5.8 12.4 12.4"/></>,
  stamp: <><path d="M9 14c.5-3-1.5-4.5-1.5-6.800a4.5 4.5 0 0 1 9 0C16.5 9.5 14.5 11 15 14"/><path d="M5 14h14v3.500H5zM5 20.500h14"/></>,
  talk: <><path d="M4 5.500h16v11H11l-4.5 3.500v-3.500H4z"/><path d="M8 9.500h8M8 12.700h5"/></>,
  shield: <><path d="M12 3 5 5.800v5.400c0 4.5 2.9 7.6 7 9.8 4.1-2.2 7-5.3 7-9.800V5.800z"/><path d="m9 12 2.2 2.200L15.2 10"/></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></>,
  pen: <><path d="M4 20l1-4.500L16.5 4l3.5 3.500L8.5 19z"/><path d="m14 6.5 3.5 3.5"/></>,
  undo: <><path d="M8.5 5 4 9.5 8.5 14"/><path d="M4 9.500h10a5.5 5.5 0 0 1 0 11h-3"/></>,
  phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10 10.5a4 4 0 0 1 4 0M9 8a6.5 6.5 0 0 1 6 0M11 18h2"/></>,
  check: <><path d="M4.5 12.5 10 18 19.5 6.5"/></>,
  cross: <><path d="m6 6 12 12M18 6 6 18"/></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  text: <><path d="M4 6h16M4 12h16M4 18h10"/></>,
};

export default function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={{ arrow: 2, check: 2.6, cross: 2.4 }[name] ?? 1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
