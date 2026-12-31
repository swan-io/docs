import fs from "node:fs";
import { asBlocks, asInline, attr, inlineCode, paragraph, strong, text } from "../mdast.mjs";

// DOC-1883: the blocks of Country coverage (src/components/CountryCoverage).
// The map and the table read the component's own list, so they cannot drift.
const COUNTRIES = JSON.parse(fs.readFileSync(new URL("../../../src/components/CountryCoverage/countries.json", import.meta.url), "utf8"));

const mark = (label) => () => asInline([text(label)]);
// A line -> "**Title**: text", its title read from `key`.
const line = (key) => (node, k) => asInline([strong([text(attr(node, key))]), text(": "), ...k.body(node)]);
// The lines as a list, then what else the block holds.
const lines = (row) => (node, k) => asBlocks([k.rows(node, [row]), ...k.flow(k.rest(node, [row]))]);

export default {
  // The map -> its counts; the countries themselves are in the table.
  CoverageMap: () => {
    const n = (key) => COUNTRIES.filter((c) => c[key]).length;
    return asBlocks([
      paragraph([text(`Number of countries: ${COUNTRIES.length} with accounts, ${n("cards")} with cards, ${n("localIbans")} with local IBANs, ${n("applePay")} with Apple Pay, and ${n("googlePay")} with Google Pay.`)]),
    ]);
  },
  CoverageTable: () => {
    const row = (cells) => ({ type: "tableRow", children: cells.map((c) => ({ type: "tableCell", children: [typeof c === "string" ? text(c) : c] })) });
    const yes = (v) => (v ? "Yes" : "No");
    return asBlocks([
      {
        type: "table",
        children: [
          row(["Country", "Accounts", "Cards", "Local IBANs", "Apple Pay", "Google Pay"]),
          ...COUNTRIES.map((c) => row([c.name, "Yes", yes(c.cards), c.localIbans ? inlineCode(c.iso2) : "No", yes(c.applePay), yes(c.googlePay)])),
        ],
      },
    ]);
  },
  Available: mark("Yes"),
  Eligible: mark("Eligible"),
  Ineligible: mark("Not eligible"),
  FeatureLines: lines("FeatureLine"),
  FeatureLine: line("title"),
  AddressExample: lines("AddressLine"),
  AddressLine: line("label"),
};
