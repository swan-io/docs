// True when nothing should travel or play by itself: the reader asked for less
// motion, or there is no window to ask (the server render).
export const lessMotion = () =>
  typeof window === "undefined" || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
