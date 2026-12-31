import React, { useEffect, useState } from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/HowSwanWorks/icons";
import COUNTRIES from "./countries.json";
import OUTLINES from "./outlines.json";

// DOC-1883: the blocks of /get-started/become-a-partner/country-coverage.
//   <CoverageMap />                                    the map, its four switches, and a card per country
//   <FeatureLines><FeatureLine icon title>text</FeatureLine></FeatureLines>
//   <CoverageTable />                                  the 30 countries
//   <Available />  <Eligible />  <Ineligible />        marks for a table cell
//   <AddressExample><AddressLine label on>value</AddressLine> then a list</AddressExample>
// The map, its counts, and the table read one list, countries.json: a country
// that gains a feature is changed there, and nowhere else.
// outlines.json was traced from the mapchart.net maps the page used before, so
// the credit stays under the map.
// Every block has a renderer in plugins/md-mirror/mdToMarkdown.mjs; the styles
// are in src/css/ia-how.css.

const FEATURES = [
  { key: "accounts", icon: "account", title: "Accounts", has: () => 1, off: null },
  { key: "cards", icon: "card", title: "Cards", has: (c) => +c.cards, off: "Accounts only" },
  { key: "local-ibans", icon: "iban", title: "Local IBANs", has: (c) => +c.localIbans, off: "Not available" },
  // half: Apple Pay without Google Pay
  { key: "wallets", icon: "phone", title: "Digital wallets", has: (c) => (c.googlePay ? 1 : c.applePay ? 0.5 : 0), off: "Accounts only" },
];
const count = (f) => COUNTRIES.filter((c) => f.has(c)).length;
const flag = (c) => String.fromCodePoint(...[...c.iso2].map((l) => 0x1f1a5 + l.charCodeAt(0)));
const state = (v) => (v === 1 ? " is-on" : v ? " is-half" : "");

// Two countries are too small for an outline: a circle [x, y].
function Land({ country, feature, at }) {
  const shape = OUTLINES.lands[country.code];
  const [x, y] = Array.isArray(shape) ? shape : OUTLINES.centres[country.code];
  const [ox, oy] = OUTLINES.origin;
  const props = {
    className: `cc-l${state(feature.has(country))}${at ? " is-at" : ""}`,
    "data-land": country.code,
    // the colour spreads from the centre of the map
    style: { "--late": at ? "0ms" : `${Math.round(Math.hypot(x - ox, y - oy) / 3.2)}ms` },
  };
  return Array.isArray(shape) ? <circle {...props} cx={x} cy={y} r="16" /> : <path {...props} d={shape} />;
}

function Outlines({ feature, country }) {
  const { width, height } = OUTLINES;
  const small = (c) => Array.isArray(OUTLINES.lands[c.code]);
  return (
    <svg className="cc-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Map of Europe. ${feature.title}: ${count(feature)} countries, listed in the table on this page.`}>
      <defs>
        <pattern id="cc-hatch" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect className="cc-h1" width="17" height="17" />
          <rect className="cc-h2" width="8.5" height="17" />
        </pattern>
      </defs>
      <path className="cc-other" d={OUTLINES.other} />
      {[...COUNTRIES].sort((a, b) => small(a) - small(b)).map((c) => <Land key={c.code} country={c} feature={feature} />)}
      {/* the chosen country again, on top, so that no neighbour covers its outline */}
      <Land country={country} feature={feature} at />
    </svg>
  );
}

function CountryCard({ country: c }) {
  const rows = [
    ["Accounts", true],
    ["Cards", c.cards],
    [c.localIbans ? <>Local <code>{c.iso2}</code> IBANs</> : "Local IBANs", c.localIbans],
    ["Apple Pay", c.applePay],
    ["Google Pay", c.googlePay],
  ];
  return (
    <div className="cc-card" key={c.code}>
      <div className="cc-card__h"><span>{flag(c)}</span><b>{c.name}</b></div>
      <ul>
        {rows.map(([label, yes], i) => (
          <li key={i} className={yes ? "yes" : "no"}>
            <Icon name={yes ? "check" : "cross"} />
            <span>{label}{!yes && <span className="cc-sr">: not available</span>}</span>
          </li>
        ))}
      </ul>
      {c.documents && <Link className="cc-card__go" to={c.documents}>Company documents<Icon name="arrow" /></Link>}
    </div>
  );
}

export function CoverageMap() {
  const [key, setKey] = useState("accounts");
  const [code, setCode] = useState("ESP");
  const feature = FEATURES.find((f) => f.key === key);

  // A link to one of the old tabs (#map-cards) opens the map on that feature.
  useEffect(() => {
    const read = () => {
      const f = FEATURES.find((x) => [`#map-${x.key}`, `#${x.icon === "phone" ? "digital-wallets" : x.key}-coverage-map`].includes(window.location.hash));
      if (f) setKey(f.key);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const point = (e) => {
    const land = e.target.closest && e.target.closest("[data-land]");
    if (land) setCode(land.dataset.land);
  };
  return (
    <div className="hw">
      <div className="cc-sw" role="group" aria-label="Feature on the map">
        {FEATURES.map((f) => (
          <button key={f.key} type="button" aria-pressed={f.key === key} onClick={() => setKey(f.key)}>
            <span className="cc-sw__t"><Icon name={f.icon} />{f.title}</span>
            <b>{count(f)}</b><small>countries</small>
          </button>
        ))}
      </div>
      <div className="cc-body">
        <div className="cc-fig" onPointerOver={point} onClick={point}>
          <Outlines feature={feature} country={COUNTRIES.find((c) => c.code === code)} />
          <div className="cc-key">
            <span><i className="is-on" />{key === "wallets" ? "Apple Pay and Google Pay" : "Available"}</span>
            {key === "wallets" && <span><i className="is-half" />Apple Pay only</span>}
            {feature.off && <span><i />{feature.off}</span>}
          </div>
        </div>
        <CountryCard country={COUNTRIES.find((c) => c.code === code)} />
      </div>
      <small className="cc-credit">Map outlines: mapchart.net</small>
    </div>
  );
}

// ---------- what each feature includes ----------
export function FeatureLines({ children }) {
  return (
    <div className="hw">
      <div className="cc-lines">{children}</div>
    </div>
  );
}
export function FeatureLine({ icon, title, children }) {
  return (
    <div>
      <span className="hw-ic hw-ic--s"><Icon name={icon} /></span>
      <b>{title}</b>
      <div>{children}</div>
    </div>
  );
}

// ---------- marks for a table cell ----------
export function Available() {
  return <span className="cc-y" role="img" aria-label="Available" title="Available"><Icon name="check" /></span>;
}
function Unavailable() {
  return <span className="cc-n" role="img" aria-label="Not available" title="Not available" />;
}
export function Eligible() {
  return <span className="cc-v cc-v--yes"><Icon name="check" />Eligible</span>;
}
export function Ineligible() {
  return <span className="cc-v cc-v--no"><Icon name="cross" />Not eligible</span>;
}

// ---------- the 30 countries ----------
// The box and the filter have the markup of src/rehype/tableBox.js, which sees
// only the tables written in a page; src/clientModules/tables.js runs both.
export function CoverageTable() {
  const n = COUNTRIES.length;
  const mark = (yes) => (yes ? <Available /> : <Unavailable />);
  return (
    <div className="ia-table cc-table">
      <div className="ia-table__tools">
        <label className="ia-table__filter">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
          <input type="search" placeholder={`Filter ${n} rows`} aria-label={`Filter the ${n} rows of this table`} autoComplete="off" spellCheck="false" />
        </label>
        <span className="ia-table__count" aria-live="polite">{`${n} rows`}</span>
      </div>
      <table>
        <thead>
          <tr><th>Country</th><th>Accounts</th><th>Cards</th><th>Local IBANs</th><th>Apple Pay</th><th>Google Pay</th></tr>
        </thead>
        <tbody>
          {COUNTRIES.map((c) => (
            <tr key={c.code}>
              <td>{flag(c)} <b>{c.name}</b></td>
              <td><Available /></td>
              <td>{mark(c.cards)}</td>
              <td>{c.localIbans ? <code>{c.iso2}</code> : <Unavailable />}</td>
              <td>{mark(c.applePay)}</td>
              <td>{mark(c.googlePay)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------- a filled-in address ----------
export function AddressLine({ label, on, children }) {
  return <div className={on ? "is-on" : undefined}><small>{label}</small><span>{children}</span></div>;
}
export function AddressExample({ children }) {
  const all = React.Children.toArray(children).filter(React.isValidElement);
  const isLine = (c) => c.props.label;
  return (
    <div className="hw">
      <div className="cc-ex">
        <div className="cc-form">{all.filter(isLine)}</div>
        <div>{all.filter((c) => !isLine(c))}</div>
      </div>
    </div>
  );
}
