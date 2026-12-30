import React, {useCallback, useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {useColorMode} from '@docusaurus/theme-common';
import './styles.css';

// The theme switch (DOC-1834): a round button in the bottom-right corner of
// every page, mounted by src/theme/Layout. It takes the place of the theme's
// own button in the top bar (src/theme/Navbar/ColorModeToggle renders nothing).
//
// The button opens a menu of three: Light, Dark, and System (follow the
// reader's device, which is also what a first visit does). The choice is kept
// in the reader's browser by the theme; System clears it.
//
// A change cross-fades in a quarter of a second where the browser has view
// transitions; elsewhere, and for readers who ask for less motion, it snaps.

// --dk-page in src/css/ia-dark.css: the phone's browser bar takes it in dark.
const PAGE_DARK = '#08080a';

const ICON = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

function Sun(props) {
  return (
    <svg {...ICON} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

function Moon(props) {
  return (
    <svg {...ICON} {...props}>
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />
    </svg>
  );
}

function Screen(props) {
  return (
    <svg {...ICON} {...props}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

function Tick() {
  return (
    <svg {...ICON} strokeWidth={2.2} className="ia-theme-menu__tick">
      <path d="M5 12.5 10 17.5 19 7" />
    </svg>
  );
}

// value is what the theme stores: null means "follow the device".
const CHOICES = [
  {value: 'light', label: 'Light', Icon: Sun},
  {value: 'dark', label: 'Dark', Icon: Moon},
  {value: null, label: 'System', Icon: Screen},
];

export default function ThemeSwitch() {
  const {colorMode, colorModeChoice, setColorMode} = useColorMode();
  const dark = colorMode === 'dark';
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);
  const menu = useRef(null);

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

  const close = useCallback((refocus) => {
    setOpen(false);
    if (refocus && button.current) button.current.focus();
  }, []);

  // Once open: focus the current choice, and close on a click elsewhere or on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const current = menu.current && menu.current.querySelector('[aria-checked="true"]');
    if (current) current.focus();
    const onDown = (e) => {
      if (root.current && !root.current.contains(e.target)) close(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const choose = useCallback(
    (value) => {
      close(true);
      if (value === colorModeChoice) return;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (calm || typeof document.startViewTransition !== 'function') {
        setColorMode(value);
        return;
      }
      document.startViewTransition(() => {
        flushSync(() => setColorMode(value));
      });
    },
    [close, colorModeChoice, setColorMode],
  );

  // Arrow keys, Home, and End move through the menu; Tab leaves and closes it.
  const onMenuKey = (e) => {
    const items = [...menu.current.querySelectorAll('[role="menuitemradio"]')];
    const at = items.indexOf(document.activeElement);
    let to = -1;
    if (e.key === 'ArrowDown') to = (at + 1) % items.length;
    else if (e.key === 'ArrowUp') to = (at - 1 + items.length) % items.length;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = items.length - 1;
    else if (e.key === 'Tab') close(false);
    if (to >= 0) {
      e.preventDefault();
      items[to].focus();
    }
  };

  const onButtonKey = (e) => {
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !open) {
      e.preventDefault();
      setOpen(true);
    }
  };

  // Both icons are in the markup and the stylesheet shows one from the page's
  // theme, so the right one is there before the page's script has started.
  return (
    <div className="ia-theme" ref={root}>
      {open && (
        <div className="ia-theme-menu" role="menu" aria-label="Theme" ref={menu} onKeyDown={onMenuKey}>
          {CHOICES.map(({value, label, Icon}) => {
            const on = value === colorModeChoice;
            return (
              <button
                key={label}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                className="ia-theme-menu__item"
                onClick={() => choose(value)}>
                <Icon className="ia-theme-menu__icon" />
                <span>{label}</span>
                {on && <Tick />}
              </button>
            );
          })}
        </div>
      )}
      <button
        type="button"
        className="ia-theme-switch"
        ref={button}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onButtonKey}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Theme"
        title={open ? undefined : 'Theme'}>
        <Sun className="ia-theme-switch__sun" />
        <Moon className="ia-theme-switch__moon" />
      </button>
    </div>
  );
}
