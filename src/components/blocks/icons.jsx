import React from "react";

// The icons of the blocks (DOC-1883): one 24-unit grid, drawn with the text
// colour. A new icon is one line here, named for what it shows.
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
  review: <><path d="M13 3.5H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2H11M13 3.5 18 8.5M13 3.5v5h5v2"/><circle cx="16" cy="16" r="3.5"/><path d="m18.7 18.7 2.3 2.3"/></>,
  warn: <><path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17h.01"/></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></>,
  life: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="m5.7 5.7 3.8 3.8M14.5 14.5l3.8 3.8M18.3 5.7l-3.8 3.8M9.5 14.5l-3.8 3.8"/></>,
  adult: <><circle cx="12" cy="12" r="9"/><path d="M8.3 9v6M12.2 11.6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12.2 15.3a1.85 1.85 0 1 0 0-3.7 1.85 1.85 0 0 0 0 3.7zM16.5 10.7v2.6M15.2 12h2.6"/></>,
  crypto: <><path d="m12 3 7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M10 8.5v7M10 8.5h2.7a1.7 1.7 0 0 1 0 3.5H10h3.2a1.75 1.75 0 0 1 0 3.5H10"/></>,
  coins: <><ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5.5c0 1.7 3.1 3 7 3s7-1.3 7-3V6.5M5 12v5.5c0 1.7 3.1 3 7 3s7-1.3 7-3V12"/></>,
  gem: <><path d="M7 4h10l4 5.5L12 20.5 3 9.5zM3 9.5h18M9 9.5l3 11 3-11L12 4z"/></>,
  factory: <><path d="M3.5 20.5v-10l5.5 3.5v-3.5l5.5 3.5V4h4.5l1.5 16.5z"/><path d="M8 17h.01M12 17h.01M16 17h.01"/></>,
  dice: <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/></>,
  orb: <><circle cx="12" cy="10.5" r="7"/><path d="M7 20.5h10l-1.5-3.8M8.5 16.7 7 20.5M9 9.5a3.5 3.5 0 0 1 3-2.5"/></>,
  target: <><circle cx="12" cy="12" r="7"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M12 12h.01"/></>,
  pill: <><path d="M4.9 12.7 12.7 4.9a4.5 4.5 0 0 1 6.4 6.4l-7.8 7.8a4.5 4.5 0 0 1-6.4-6.4zM8.8 8.8l6.4 6.4"/></>,
  leaf: <><path d="M5 19C4 10 10 4.5 20 4.5 20.5 14 15 20 7 17.5M5 20.5c1.5-5 4.5-8 9-10"/></>,
  briefcase: <><rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3 12.5h18M12 11.5v2.5"/></>,
  truck: <><path d="M2.5 6h11v10.5h-11zM13.5 9.5h4l4 3.7v3.3h-8"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></>,
  rocket: <><path d="M9 15c-1-1-1-1-2.5-1.5C8 8 12 3.5 20.5 3.5 20.5 12 16 16 10.5 17.5 10 16 10 16 9 15zM6.5 13.5 3.5 13l3-4 3-.5M10.5 17.5l.5 3 4-3 .5-3M5 19l-1.5 1.5"/><circle cx="14.5" cy="9.5" r="1.7"/></>,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M16.75 13.5V20M13.5 16.75H20"/></>,
  text: <><path d="M4 6h16M4 12h16M4 18h10"/></>,
  doc: <><path d="M13 3.5H6.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M13 3.5V8h4.5M8 12.5h6M8 16h6"/></>,
  cert: <><rect x="3.5" y="4" width="17" height="12" rx="2"/><path d="M7 8h7M7 11.5h4"/><circle cx="16" cy="14.5" r="2.7"/><path d="m14.5 17-.8 4 2.3-1.3 2.3 1.3-.8-4"/></>,
  medal: <><circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/></>,
  school: <><path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c1.5 1.5 3.3 2.2 5.5 2.2s4-.7 5.5-2.2v-4.5M21.5 9.5v5"/></>,
  call: <><path d="M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2.5 2.5 0 0 1-2.5 2.5A14.5 14.5 0 0 1 3.5 6 2.5 2.5 0 0 1 6 3.5z"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/></>,
  expand: <><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 5.5v-1a1 1 0 0 0-1-1h-10a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/></>,
  video: <><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3v9l-6-3"/></>,
  server: <><rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M7.5 7.5h.01M7.5 16.5h.01M11 7.5h5.5M11 16.5h5.5"/></>,
  safe: <><rect x="3.5" y="4" width="17" height="14.5" rx="2.5"/><circle cx="12" cy="11.25" r="3.5"/><path d="M12 7.75v1.5M12 13.25v1.5M8.5 11.25H10M14 11.25h1.5M6.5 18.5v2M17.5 18.5v2"/></>,
  both: <><circle cx="9" cy="12" r="5.8"/><circle cx="15" cy="12" r="5.8"/></>,
  code: <><path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5"/></>,
  bug: <><rect x="7.5" y="8" width="9" height="12" rx="4.5"/><path d="M9 8a3 3 0 0 1 6 0M12 12v8M3.5 13h4M16.5 13h4M4.5 7l3.3 2.5M19.5 7l-3.3 2.5M4.5 19.5 7.8 17M19.5 19.5 16.2 17"/></>,
};

export default function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={{ arrow: 2, expand: 2, check: 2.6, cross: 2.4, dice: 2.1, adult: 1.6 }[name] ?? 1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
