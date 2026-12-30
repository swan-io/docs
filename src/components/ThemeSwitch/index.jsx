import React, {useCallback, useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {useColorMode} from '@docusaurus/theme-common';
import './styles.css';

// The theme switch (DOC-1834): a round button in the bottom-right corner of
// every page, mounted by src/theme/Layout. It takes the place of the theme's
// own button in the top bar (src/theme/Navbar/ColorModeToggle renders nothing).
//
// The button opens a menu of three: Light, Dark, and System (follow the
// reader's device). A first visit is light, whatever the device is set to:
// the device's theme is used only once the reader picks System.
//
// The choice is kept in the reader's browser. The theme keeps Light or Dark
// under "theme". It has no System of its own that a first visit would not
// also get, so System is kept here, under "ia-theme-follow": while it is set,
// this component hands the device's theme to the theme, and a script in
// <head> (docusaurus.config.js, headTags) does the same before the page is
// drawn.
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

// Kept in the reader's browser while they follow their device.
const FOLLOW_KEY = 'ia-theme-follow';
const FOLLOW_VALUE = 'system';
const DEVICE_DARK = '(prefers-color-scheme: dark)';

function readFollow() {
  try {
    return window.localStorage.getItem(FOLLOW_KEY) === FOLLOW_VALUE;
  } catch (e) {
    return false;
  }
}

function writeFollow(on) {
  try {
    if (on) window.localStorage.setItem(FOLLOW_KEY, FOLLOW_VALUE);
    else window.localStorage.removeItem(FOLLOW_KEY);
  } catch (e) {
    // No storage: the choice lasts until the page is left.
  }
}

function deviceMode() {
  return window.matchMedia(DEVICE_DARK).matches ? 'dark' : 'light';
}

// value is the reader's choice: null means "follow the device".
const CHOICES = [
  {value: 'light', label: 'Light', Icon: Sun},
  {value: 'dark', label: 'Dark', Icon: Moon},
  {value: null, label: 'System', Icon: Screen},
];

export default function ThemeSwitch() {
  const {colorMode, colorModeChoice, setColorMode} = useColorMode();
  const dark = colorMode === 'dark';
  const [open, setOpen] = useState(false);
  // Read after the page's script has started, like the theme's own choice.
  const [follow, setFollow] = useState(false);
  const choice = follow ? null : colorModeChoice;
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

  // The choice as stored, and as changed in another tab.
  useEffect(() => {
    setFollow(readFollow());
    const onStorage = (e) => {
      if (e.key === FOLLOW_KEY || e.key === null) setFollow(readFollow());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // On System, a change of the device's theme changes the page's. It is not
  // stored: the script in <head> reads the device again on the next page load.
  useEffect(() => {
    if (!follow) return undefined;
    const media = window.matchMedia(DEVICE_DARK);
    const onChange = () => setColorMode(deviceMode(), {persist: false});
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [follow, setColorMode]);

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
      if (value === choice) return;
      const apply = () => {
        const system = value === null;
        writeFollow(system);
        setFollow(system);
        setColorMode(system ? deviceMode() : value);
      };
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (calm || typeof document.startViewTransition !== 'function') {
        apply();
        return;
      }
      document.startViewTransition(() => {
        flushSync(apply);
      });
    },
    [close, choice, setColorMode],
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
            const on = value === choice;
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
