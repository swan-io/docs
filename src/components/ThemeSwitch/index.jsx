import React, {useCallback, useEffect} from 'react';
import {flushSync} from 'react-dom';
import {useColorMode} from '@docusaurus/theme-common';
import './styles.css';

// The light and dark switch (DOC-1834): a round button in the bottom-right
// corner of every page, mounted by src/theme/Layout. It takes the place of the
// theme's own button in the top bar (src/theme/Navbar/ColorModeToggle renders
// nothing). The reader's choice is kept in their browser by the theme.
//
// A change cross-fades in a quarter of a second where the browser has view
// transitions; elsewhere, and for readers who ask for less motion, it snaps.

// --dk-page in src/css/ia-dark.css: the phone's browser bar takes it in dark.
const PAGE_DARK = '#0f0e13';

function Sun() {
  return (
    <svg className="ia-theme-switch__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

function Moon() {
  return (
    <svg className="ia-theme-switch__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />
    </svg>
  );
}

export default function ThemeSwitch() {
  const {colorMode, setColorMode} = useColorMode();
  const dark = colorMode === 'dark';

  useEffect(() => {
    let meta = document.querySelector('meta[name="theme-color"][data-ia-theme]');
    if (!dark) {
      if (meta) meta.remove();
      return;
    }
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.setAttribute('data-ia-theme', '');
      document.head.appendChild(meta);
    }
    meta.content = PAGE_DARK;
  }, [dark]);

  const flip = useCallback(() => {
    const next = dark ? 'light' : 'dark';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || typeof document.startViewTransition !== 'function') {
      setColorMode(next);
      return;
    }
    document.startViewTransition(() => {
      flushSync(() => setColorMode(next));
    });
  }, [dark, setColorMode]);

  // Both icons are in the markup and the stylesheet shows one from the page's
  // theme, so the right one is there before the page's script has started.
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className="ia-theme-switch" onClick={flip} aria-label={label} title={label}>
      <Sun />
      <Moon />
    </button>
  );
}
