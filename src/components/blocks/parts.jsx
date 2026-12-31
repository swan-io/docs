import React, { Children, forwardRef, isValidElement, useEffect, useState } from "react";
import Link from "@docusaurus/Link";
import Icon from "./icons";

// The parts the blocks are built from. A page never writes them: it writes the
// blocks of ./index.jsx and of the page folders, which src/theme/MDXComponents.js
// registers whole. So a part lives here, never in a file of blocks.
// The styles are in src/css/ia-how.css, their dark values in src/css/ia-dark.css.

// The outer box of every block: a size container that holds the --hw-* colours.
// `grid` is the class of the one child that lays the content out.
export const Block = forwardRef(function Block({ grid, children }, ref) {
  return <div className="hw" ref={ref}>{grid ? <div className={grid}>{children}</div> : children}</div>;
});

// A block that only lays its children out: group("hw-three").
export const group = (grid) =>
  function Group({ children }) {
    return <Block grid={grid}>{children}</Block>;
  };
// Two columns, one under 34rem.
export const TwoUp = group("ls-two");

// The element children of a block, without the white space between them. With
// `type`, only the ones drawn by that component: the same function, not a
// wrapper around it.
export const elements = (children, type) => Children.toArray(children).filter((c) => isValidElement(c) && (!type || c.type === type));

// An icon on its tinted tile. `size` is "s" or "l"; `tone` takes the colour of
// a party ("you", "user", "swan").
export function IconTile({ name, size, tone }) {
  return <span className={`hw-ic${tone ? ` hw-party--${tone}` : ""}${size ? ` hw-ic--${size}` : ""}`}><Icon name={name} /></span>;
}

// A card in the colour of a party: its icon, its title, then what the block
// puts under them.
export function PartyCard({ kind, icon = kind, size, className, title, children }) {
  return (
    <div className={`hw-party${className ? ` ${className}` : ""} hw-party--${kind}`}>
      <IconTile name={icon} size={size} />
      <b>{title}</b>
      {children}
    </div>
  );
}

// A line of a list: a small icon, a title, then its text.
export function IconLine({ icon, title, className, children }) {
  return (
    <div className={className}>
      <IconTile name={icon} size="s" />
      <b>{title}</b>
      <div>{children}</div>
    </div>
  );
}

// A line of a <dl>: a label, its value, and a note in small type.
export function Fact({ label, note, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}{note && <small>{note}</small>}</dd>
    </div>
  );
}

// The drawing of an interface: "api", "dashboard", "web", or "frontend". It
// repeats the title beside it, so screen readers skip it.
const THUMBS = {
  api: (
    <span className="hw-th hw-th--api" aria-hidden="true">
      <i><b>query</b> {"{"}</i>
      <i>{"\u00a0\u00a0"}<em>accounts</em> {"{"}</i>
      <i>{"\u00a0\u00a0\u00a0\u00a0..."}</i>
    </span>
  ),
  dashboard: (
    <span className="hw-th hw-th--dash" aria-hidden="true">
      <span>
        {[38, 62, 48, 84, 70].map((h) => <u key={h} style={{ height: `${h}%` }} />)}
      </span>
    </span>
  ),
  web: (
    <span className="hw-th hw-th--web" aria-hidden="true">
      <span><s /><b /><i /><i /><i /></span>
    </span>
  ),
  frontend: (
    <span className="hw-th hw-th--open" aria-hidden="true">
      <span><b /><i /></span>
      <span><b /><i /></span>
      <span><b /><i /></span>
    </span>
  ),
};
export const Thumb = ({ kind }) => THUMBS[kind];

// The button that ends a card: the name of a page, then an arrow.
export function GoLink({ to, children }) {
  return <Link className="bp-go" to={to}>{children}<Icon name="arrow" /></Link>;
}

// The button that copies a text, then says so. `target` is the ref of the text
// on the page, selected when the browser refuses the copy; `read` gives the text
// to copy when it isn't the one on the page.
export function CopyButton({ label = "Copy", target, read = () => target.current.textContent.trim() }) {
  const [said, setSaid] = useState(label);
  useEffect(() => {
    if (said === label) return undefined;
    const t = setTimeout(() => setSaid(label), 1800);
    return () => clearTimeout(t);
  }, [said, label]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(read());
      setSaid("Copied");
    } catch {
      // A text in a closed <details> can't be selected: open it first.
      target.current.closest("details")?.setAttribute("open", "");
      const range = document.createRange();
      range.selectNodeContents(target.current);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      setSaid("Selected");
    }
  };
  return <button type="button" onClick={copy}><Icon name={said === "Copied" ? "check" : "copy"} /><span aria-live="polite">{said}</span></button>;
}
