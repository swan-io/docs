import React from "react";
import Link from "@docusaurus/Link";
import NODES from "./nodes.json";

// DOC-1883: the Swan data model, redrawn from
// docs/images/get-started/welcome/data-model.png so that each box opens the
// page that owns the object. Boxes and routes live in nodes.json, which the
// Markdown mirror reads too (plugins/md-mirror/mdToMarkdown.mjs). Styles reuse
// the .ia-concept-* family of src/css/ia-shell.css. The cardinalities on each
// line are the ones of the original picture: `1`, `0..1`, and `n`.

const W = 390;
const H = 75;

// Vertical link between two stacked boxes: [x, y of the upper dot, upper label, lower label].
const VERTICAL = [
  [840, 187, "1", "0..1"],
  [840, 382, "1", "n"],
  [840, 577, "1", "n"],
  [840, 772, "n", "1"],
  [328, 382, "1", "n"],
  [328, 577, "1", "n"],
];
// Horizontal link between two neighbours: [x of the left dot, y, left label, right label].
const HORIZONTAL = [
  [539, 525, "n", "1"],
  [539, 720, "0..1", "n"],
  [1050, 735, "n", "0..1"],
];

function Dot({ x, y }) {
  return <circle className="ia-concept-dot" cx={x} cy={y} r="7" />;
}

export default function DataModel() {
  return (
    <div className="ia-concept-diagram ia-data-model">
      <svg
        viewBox="100 70 1480 910"
        role="group"
        aria-label="Swan data model: account onboarding, account holder, account, account membership, user, card, transaction, IBAN, and payment. Each box links to the page of that object."
      >
        {VERTICAL.map(([x, y, a, b]) => (
          <g key={`v${x}-${y}`}>
            <line className="ia-concept-line" x1={x} y1={y} x2={x} y2={y + 90} />
            <Dot x={x} y={y} />
            <Dot x={x} y={y + 90} />
            <text className="ia-concept-card" x={x + 17} y={y + 32}>{a}</text>
            <text className="ia-concept-card" x={x + 17} y={y + 80}>{b}</text>
          </g>
        ))}
        {HORIZONTAL.map(([x, y, a, b]) => (
          <g key={`h${x}-${y}`}>
            <line className="ia-concept-line" x1={x} y1={y} x2={x + 90} y2={y} />
            <Dot x={x} y={y} />
            <Dot x={x + 90} y={y} />
            <text className="ia-concept-card" x={x + 9} y={y + 31}>{a}</text>
            <text className="ia-concept-card" x={x + 72} y={y + 31}>{b}</text>
          </g>
        ))}
        <g>
          <line className="ia-concept-line" x1="1050" y1="549" x2="1140" y2="698" />
          <Dot x={1050} y={549} />
          <Dot x={1140} y={698} />
          <text className="ia-concept-card" x="1046" y="594">1</text>
          <text className="ia-concept-card" x="1110" y="700">n</text>
        </g>
        {NODES.map((n) => (
          <Link key={n.label} to={n.to} className="ia-concept-node" aria-label={`${n.label}, in ${n.section}`}>
            <rect x={n.x} y={n.y} width={W} height={H} rx="8" />
            <text className="ia-concept-node__label" x={n.x + W / 2} y={n.y + 36} textAnchor="middle">{n.label}</text>
            <text className="ia-concept-node__sub" x={n.x + W / 2} y={n.y + 61} textAnchor="middle">{n.section}</text>
          </Link>
        ))}
      </svg>
    </div>
  );
}
