import Link from "@docusaurus/Link";
import { usePluginData } from "@docusaurus/useGlobalData";
import React, { useEffect, useRef } from "react";
import s from "@site/src/pages/index.module.css";
import SearchField from "./SearchField";
import { Icon, Light, trackPointer } from "./parts";

const API_REFERENCE = "https://api-reference.swan.io";

// The title, one word at a time: the words rise in turn when the page opens.
// The last word, "build?", is written in the hero, with its underline.
const TITLE_WORDS = ["What", "would", "you", "like", "to"];

export default function Hero({ hint }) {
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
