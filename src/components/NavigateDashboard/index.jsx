import React, { Children } from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { IconTile, PartyCard, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/partner-operations/navigate-dashboard. The
// words stay in the page; these components only draw them:
//   <DashboardSections><DashboardSection icon title to>text</DashboardSection></DashboardSections>
//   <RoleCards><RoleCard kind icon title>a list</RoleCard></RoleCards>
//   <SettingOwners><SettingOwner kind icon title><Setting title>text</Setting></SettingOwner></SettingOwners>
//   <ActionPaths><ActionPath action to>**Dashboard** > **Data** > select the user</ActionPath></ActionPaths>
//   <SupportLists><SupportList icon title>a list</SupportList></SupportLists>
// The page also draws <StepCards>, <Tricks>, <ReadingNotes>, and <GuideRows>, blocks of
// other pages. The renderers are in plugins/md-mirror/blocks/NavigateDashboard.mjs.
// The styles are in src/css/ia-how.css.

// ---------- the sections side by side: a drawing, not a copy of the Dashboard ----------
// With `to`, the section opens its part of the page. Without it, it is the toggle.
export const DashboardSections = group("nd-dash");
export function DashboardSection({ icon, title, to, children }) {
  if (!to) return <div><b>{title}<i aria-hidden="true" /></b><span>{children}</span></div>;
  return <Link to={to}><b><Icon name={icon} />{title}</b><span>{children}</span></Link>;
}

// ---------- who does what, one task per line ----------
export const RoleCards = group("hw-three");
export const RoleCard = (props) => <PartyCard {...props} className="nd-role" />;

// ---------- the settings, under the people who configure them ----------
export const SettingOwners = group("ls-two");
export const SettingOwner = ({ children, ...props }) => <PartyCard {...props} className="nd-set"><dl>{children}</dl></PartyCard>;
export const Setting = ({ title, children }) => <div><dt>{title}</dt><dd>{children}</dd></div>;

// ---------- an action, then the path to it ----------
// The page writes the path as text, cut at each " > ". What is bold is drawn as a button.
const steps = (children) =>
  Children.toArray(children).reduce(
    (path, part) => {
      const [first, ...rest] = typeof part === "string" ? part.split(/\s*>\s*/) : [part];
      path[path.length - 1].push(first);
      rest.forEach((text) => path.push([text]));
      return path;
    },
    [[]]
  );
export const ActionPaths = group("nd-acts");
export function ActionPath({ action, to, children }) {
  return (
    <div>
      <b>{to ? <Link to={to}>{action}</Link> : action}</b>
      <span className="nd-path">
        {steps(children).map((step, i) => (
          <React.Fragment key={i}>{i > 0 && <i>&gt;</i>}<span>{step}</span></React.Fragment>
        ))}
      </span>
    </div>
  );
}

// ---------- two lists side by side, each in a box under its title ----------
export const SupportLists = group("ls-two");
export const SupportList = ({ icon, title, children }) => (
  <div className="ft-list ft-tips nd-box">
    <div className="ft-tips__h"><IconTile name={icon} size="s" /><b>{title}</b></div>
    {children}
  </div>
);
