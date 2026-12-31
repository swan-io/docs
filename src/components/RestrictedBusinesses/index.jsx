import React, { createContext, useContext } from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/HowSwanWorks/icons";

// DOC-1883: the blocks of /get-started/become-a-partner/restricted-businesses.
// It is a legal text: every word stays in the page as Markdown, in its order,
// and these components only draw it. Nothing is folded or shown on hover only.
//   <ReadingNotes><Note icon title caution>sentence</Note></ReadingNotes>   a box of ruled lines
//   <NoteCards><Note icon title>sentence</Note></NoteCards>                 the same, as cards
//   <RestrictedActivities>
//     - [Group](#anchor): sentence                                         one line per group, same order
//     <ActivityGroup kind="prohibited | review">
//       ## Group
//       <ActivityCategory icon> ### Category, then its list </ActivityCategory>
//     </ActivityGroup>
//   </RestrictedActivities>
// The map of the two groups reads its categories and its counts from the lists
// themselves: change a list, and the map follows.
// "Name: definition." in a list becomes a name with its definition under it.
// Every block has a renderer in plugins/md-mirror/mdToMarkdown.mjs; the styles
// are in src/css/ia-how.css.

const KINDS = {
  prohibited: { icon: "ban", tag: "Prohibited", className: "rb-no" },
  review: { icon: "review", tag: "Additional review", className: "rb-re" },
};
const Kind = createContext("prohibited");
const elements = (children) => React.Children.toArray(children).filter(React.isValidElement);
const Colon = () => <span className="cc-sr">: </span>;

// ---------- sentences beside an icon ----------
export function ReadingNotes({ children }) {
  return <div className="hw"><div className="rb-read">{children}</div></div>;
}
export function NoteCards({ children }) {
  return <div className="hw"><div className="rb-three">{children}</div></div>;
}
export function Note({ icon, title, caution, children }) {
  return (
    <div className={`rb-note${caution ? " rb-note--caution" : ""}`}>
      <span className="hw-ic"><Icon name={icon} /></span>
      <div>
        {title && <b>{title}</b>}
        <p>{children}</p>
      </div>
    </div>
  );
}

// ---------- a category: an old anchor, a heading, and a list ----------
function parts(category) {
  const all = elements(category.children);
  const list = all[all.length - 1];
  const heading = all[all.length - 2];
  return { marks: all.slice(0, -2), heading, list, items: elements(list.props.children) };
}
const define = (item) => {
  const { children } = item.props;
  const cut = typeof children === "string" && children.match(/^([^:]+): (.+\.)$/s);
  return cut ? React.cloneElement(item, {}, cut[1], <Colon />, <span className="rb-def">{cut[2]}</span>) : item;
};

export function ActivityCategory({ icon, children }) {
  const kind = KINDS[useContext(Kind)];
  const { marks, heading, list, items } = parts({ children });
  const defined = items.map(define);
  return (
    <div className={`rb-row${defined.some((d, i) => d !== items[i]) ? " rb-row--defs" : ""}`}>
      {marks}
      <div className="rb-row__h">
        <span className="hw-ic"><Icon name={icon} /></span>
        <div>
          {heading}
          <span className="rb-tag"><Icon name={kind.icon} />{kind.tag}</span>
        </div>
      </div>
      {React.cloneElement(list, {}, defined)}
    </div>
  );
}

// ---------- a group: its heading, then its categories ----------
export function ActivityGroup({ kind, children }) {
  const [heading, ...categories] = elements(children);
  return (
    <Kind.Provider value={kind}>
      <div className={KINDS[kind].className}>
        <div className="rb-h2">
          <span className="hw-ic"><Icon name={KINDS[kind].icon} /></span>
          {heading}
        </div>
        <div className="hw"><div className="rb-rows">{categories}</div></div>
      </div>
    </Kind.Provider>
  );
}

// ---------- the map of the groups, then the groups ----------
export function RestrictedActivities({ children }) {
  const [lines, ...groups] = elements(children);
  return (
    <>
      <div className="hw">
        <div className="rb-doors">
          {elements(lines.props.children).map((line, i) => {
            const [link, sentence] = React.Children.toArray(line.props.children);
            const kind = KINDS[groups[i].props.kind];
            const [, ...categories] = elements(groups[i].props.children);
            return (
              <div key={link.props.href} className={`rb-door ${kind.className}`}>
                <div className="rb-door__h">
                  <span className="hw-ic"><Icon name={kind.icon} /></span>
                  <span>{link}<Colon /></span>
                </div>
                <p>{sentence.replace(/^: /, "")}</p>
                <nav aria-label={link.props.children}>
                  {categories.map((c) => {
                    const { heading, items } = parts(c.props);
                    return (
                      <Link key={heading.props.id} to={`#${heading.props.id}`}>
                        <Icon name={c.props.icon} />
                        <span>{heading.props.children}</span>
                        <small>{items.length}</small>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            );
          })}
        </div>
      </div>
      {groups}
    </>
  );
}
