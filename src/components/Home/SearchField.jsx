import React, { useEffect, useRef, useState } from "react";
import s from "@site/src/pages/index.module.css";
import { Icon } from "./parts";

// What the search field types out, one word each time its cue comes.
const SEARCH_WORDS = ["country coverage", "onboarding", "merchant payments", "webhook events", "SEPA Direct Debit"];

// The search field is a button: it opens the site's own search window, the
// one behind the navbar's search button, so there is one search to maintain.
export default function SearchField({ hint }) {
  const [typed, setTyped] = useState(null);
  const [keys, setKeys] = useState("⌘ K");
  const held = useRef(false);

  useEffect(() => {
    if (!/Mac|iPhone|iPod|iPad/i.test(navigator.platform)) setKeys("Ctrl K");
  }, []);

  // Type one real page name in the field, then put the label back. The
  // page's conductor (useConductor) calls this through `hint` when the cue
  // comes; it does nothing while a word is being typed or while the pointer
  // is on the field.
  useEffect(() => {
    if (!hint) return undefined;
    let timer;
    let word = 0;
    let busy = false;
    hint.current = () => {
      if (busy || held.current) return;
      busy = true;
      const text = SEARCH_WORDS[word];
      word = (word + 1) % SEARCH_WORDS.length;
      const erase = (n) => {
        if (n > 0) {
          setTyped(text.slice(0, n));
          timer = setTimeout(() => erase(n - 1), 22);
        } else {
          setTyped(null);
          busy = false;
        }
      };
      const type = (n) => {
        setTyped(text.slice(0, n));
        timer = n < text.length ? setTimeout(() => type(n + 1), 50) : setTimeout(() => erase(text.length - 1), 1300);
      };
      type(1);
    };
    return () => {
      clearTimeout(timer);
      hint.current = null;
    };
  }, [hint]);

  const open = () => {
    const button = document.querySelector(".DocSearch-Button");
    if (button) button.click();
  };

  // Type anywhere on the page: the search window opens with what was typed.
  // The window loads on demand, so the letters typed while it loads are kept
  // and handed to its field as soon as the field exists.
  useEffect(() => {
    let kept = "";
    let poll;
    const hand = () => {
      const input = document.querySelector(".DocSearch-Input");
      if (!input) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, kept);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      kept = "";
      return true;
    };
    const onKey = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === "/") return;
      if (!kept && e.key === " ") return;
      const el = e.target;
      if (el instanceof Element && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (!kept && document.querySelector(".DocSearch-Modal")) return;
      const button = document.querySelector(".DocSearch-Button");
      if (!button) return;
      e.preventDefault();
      if (kept) {
        kept += e.key;
        return;
      }
      kept = e.key;
      button.click();
      let tries = 0;
      clearInterval(poll);
      poll = setInterval(() => {
        tries += 1;
        if (hand() || tries > 100) {
          clearInterval(poll);
          kept = "";
        }
      }, 50);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearInterval(poll);
    };
  }, []);

  return (
    <button
      className={s.search}
      type="button"
      onClick={open}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
      aria-label="Search Swan documentation"
    >
      {/* the light that goes around the field */}
      <span className={s.ring} aria-hidden="true">
        <i />
      </span>
      <Icon name="search" />
      <span className={s.searchText}>
        {typed === null ? (
          "Search Swan documentation"
        ) : (
          <>
            Search <i>{typed}</i>
          </>
        )}
      </span>
      <kbd>{keys}</kbd>
    </button>
  );
}
