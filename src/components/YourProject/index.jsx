import React from "react";
import Icon from "@site/src/components/blocks/icons";
import { Block, IconTile, elements, group } from "@site/src/components/blocks/parts";
import { AlsoUse } from "@site/src/components/ChooseIntegration";

// DOC-1883: the blocks of /get-started/go-live/project. The words stay in the
// page; these components only draw them:
//   <ProjectUse>                                                  who has projects, and the projects between them
//     <ProjectSide kind="you | user">sentences</ProjectSide>      twice: partners, then users
//     <AlsoUse icon>sentence</AlsoUse>                            a block of src/components/ChooseIntegration
//   </ProjectUse>
//   <TextMessages>
//     <TextMessage permission="canViewAccount">                   without `permission`: none is required
//       a paragraph: the event, then a paragraph: the message
//     </TextMessage>
//   </TextMessages>
// The page also draws <ReadingNotes> (src/components/RestrictedBusinesses), <StepSide> and
// <Shot> (src/components/OriasRegistration), and <LinkBox> (src/components/blocks).
// The blocks of this file have their renderers in plugins/md-mirror/blocks/YourProject.mjs.
// The styles are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- partners and users, each linked to several projects ----------
export function ProjectUse({ children }) {
  const [partners, users] = elements(children, ProjectSide);
  return (
    <Block>
      <div className="yp-map">
        {partners}
        <div className="yp-mid" aria-hidden="true">
          <i />
          {[1, 2, 3].map((k) => <span key={k}><Icon name="grid" />Project</span>)}
          <i />
        </div>
        {users}
      </div>
      {elements(children, AlsoUse)}
    </Block>
  );
}
export const ProjectSide = ({ kind, children }) => <div className={`hw-party yp-who hw-party--${kind}`}><IconTile name={kind} /><div>{children}</div></div>;

// ---------- an event, then the text message it sends ----------
export const TextMessages = group("yp-sms");
export function TextMessage({ permission, children }) {
  const [event, message] = elements(children);
  return (
    <div>
      <div className="yp-ev">{event}<small>Permission required: {permission ? <code>{permission}</code> : <em>None</em>}</small></div>
      <div className="yp-bub">{message}</div>
    </div>
  );
}
