import React from "react";
import Link from "@docusaurus/Link";
import Icon from "./icons";

// DOC-1883: the blocks of /get-started/how-swan-works. The words stay in the
// page as Markdown; these components only draw them:
//   <Parties><Party kind title>line</Party></Parties>            the three parties
//   <UserConsent title>text</UserConsent>                        what the user sees when they consent
//   <Surfaces><SurfaceGroup title><Surface kind title to>line</Surface></SurfaceGroup></Surfaces>
//   <Environments><Environment kind title>line</Environment></Environments>
//   <NextDoors><NextDoor audience title><NextLink title to>line</NextLink></NextDoor></NextDoors>
// Every one has a renderer in plugins/md-mirror/mdToMarkdown.mjs. The styles
// are in src/css/ia-how.css, their dark values in src/css/ia-dark.css.

export function Parties({ children }) {
  return (
    <div className="hw">
      <div className="hw-three">{children}</div>
    </div>
  );
}
export function Party({ kind, title, children }) {
  return (
    <div className={`hw-party hw-party--${kind}`}>
      <span className="hw-ic hw-ic--l"><Icon name={kind} /></span>
      <b>{title}</b>
      <div className="hw-party__d">{children}</div>
    </div>
  );
}

// The phone is a drawing: the text beside it says the same.
export function UserConsent({ title, children }) {
  return (
    <div className="hw">
      <div className="hw-moment">
        <div className="hw-ph" aria-hidden="true">
          <span className="hw-ph__n" />
          <span className="hw-ph__lock"><Icon name="lock" /></span>
          <b>Confirm this transfer?</b>
          <i />
          <i />
          <span className="hw-ph__b">Confirm</span>
        </div>
        <div className="hw-moment__b">
          <b className="hw-moment__t">{title}</b>
          {children}
        </div>
      </div>
    </div>
  );
}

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

export function Surfaces({ children }) {
  return (
    <div className="hw">
      <div className="hw-doors">{children}</div>
    </div>
  );
}
export function SurfaceGroup({ title, children }) {
  return (
    <div>
      <b className="hw-doors__t">{title}</b>
      {children}
    </div>
  );
}
export function Surface({ kind, title, to, children }) {
  return (
    <Link className="hw-door" to={to}>
      {THUMBS[kind]}
      <span className="hw-door__b">
        <b>{title}<span><Icon name="arrow" /></span></b>
        <span className="hw-door__d">{children}</span>
      </span>
    </Link>
  );
}

export function Environments({ children }) {
  const [sandbox, live] = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <div className="hw">
      <div className="hw-env">
        {sandbox}
        <div className="hw-env__w"><Icon name="lock" /><span>Nothing transfers</span></div>
        {live}
      </div>
    </div>
  );
}
export function Environment({ kind, title, children }) {
  return (
    <div className={`hw-env__e hw-env__e--${kind}`}>
      <b>{title}</b>
      <div>{children}</div>
    </div>
  );
}

const AUDIENCE = { ops: "Operations", dev: "Developers" };
export function NextDoors({ children }) {
  return (
    <div className="hw">
      <div className="hw-auds">{children}</div>
    </div>
  );
}
export function NextDoor({ audience, title, children }) {
  return (
    <div className={`hw-aud hw-aud--${audience}`}>
      <span className="hw-aud__c">{AUDIENCE[audience]}</span>
      <b>{title}</b>
      {children}
    </div>
  );
}
export function NextLink({ title, to, children }) {
  return (
    <Link className="hw-aud__l" to={to}>
      <span>{title}<small>{children}</small></span>
      <Icon name="arrow" />
    </Link>
  );
}
