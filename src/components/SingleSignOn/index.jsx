import React from "react";
import { Block, IconLine, PartyCard, elements, group } from "@site/src/components/blocks/parts";
import { StepLink } from "@site/src/components/Quickstart";

// DOC-1883: the blocks of /get-started/partner-operations/sso. The words stay in the
// page; these components only draw them:
//   <NameChips>a list of names, then <AlsoUse icon>one more way</AlsoUse></NameChips>
//   <StepLine><StepLink to="#step">title of the step</StepLink></StepLine>     the steps of a section, a link to each
//   <SessionViews><SessionView kind icon title>text</SessionView></SessionViews>
//   <Fixes><Fix icon title>what to check <BackTo>[Step 3](#step)</BackTo></Fix></Fixes>
// The page also draws <StepCards> and <Tricks> (src/components/Protections), <ReadingNotes>
// (src/components/RestrictedBusinesses), and <AlsoUse> (src/components/ChooseIntegration).
// The renderers are in plugins/md-mirror/blocks/SingleSignOn.mjs, the styles in src/css/ia-how.css.

export const NameChips = group("ss-names");

// ---------- the steps on one line ----------
export const StepLine = ({ children }) => (
  <Block grid="ss-steps"><ol>{elements(children, StepLink).map((step, i) => React.cloneElement(step, { key: i, n: i + 1 }))}</ol></Block>
);

// ---------- what each kind of session shows ----------
export const SessionViews = group("ls-two");
export const SessionView = ({ children, ...props }) => <PartyCard {...props}><div className="hw-party__d">{children}</div></PartyCard>;

// ---------- a problem, what to check, and the steps to go back to ----------
export const Fixes = group("ft-rows");
export const Fix = ({ icon, title, children }) => <IconLine icon={icon} title={title}>{children}</IconLine>;
export const BackTo = ({ children }) => <span className="ss-to">{children}</span>;
