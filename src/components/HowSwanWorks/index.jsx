import React from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { Block, PartyCard, Thumb, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/how-swan-works. The words stay in the
// page as Markdown; these components only draw them:
//   <Parties><Party kind title>line</Party></Parties>            the three parties
//   <UserConsent title>text</UserConsent>                        what the user sees when they consent
//   <Surfaces><SurfaceGroup title><Surface kind title to>line</Surface></SurfaceGroup></Surfaces>
//   <Environments><Environment kind title>line</Environment></Environments>
//   <NextDoors><NextDoor audience title><NextLink title to>line</NextLink></NextDoor></NextDoors>
// Every one has a renderer in plugins/md-mirror/blocks/HowSwanWorks.mjs. The
// styles are in src/css/ia-how.css, their dark values in src/css/ia-dark.css.

export const Parties = group("hw-three");
export function Party({ kind, title, children }) {
  return (
    <PartyCard kind={kind} size="l" title={title}>
      <div className="hw-party__d">{children}</div>
    </PartyCard>
  );
}

// The phone is a drawing: the text beside it says the same.
export function UserConsent({ title, children }) {
  return (
    <Block grid="hw-moment">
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
    </Block>
  );
}

export const Surfaces = group("hw-doors");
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
      <Thumb kind={kind} />
      <span className="hw-door__b">
        <b>{title}<span><Icon name="arrow" /></span></b>
        <span className="hw-door__d">{children}</span>
      </span>
    </Link>
  );
}

export function Environments({ children }) {
  const [sandbox, live] = elements(children);
  return (
    <Block grid="hw-env">
      {sandbox}
      <div className="hw-env__w"><Icon name="lock" /><span>Nothing transfers</span></div>
      {live}
    </Block>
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
export const NextDoors = group("hw-auds");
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
