import React, { useRef } from "react";
import Link from "@docusaurus/Link";
import Icon from "@site/src/components/blocks/icons";
import { Block, CopyButton, GoLink, IconLine, IconTile, PartyCard, elements, group } from "@site/src/components/blocks/parts";

// DOC-1883: the blocks of /get-started/become-a-partner/protections. The words stay in the
// page; these components only draw them:
//   <Protects>
//     <Protect kind="swan" title>list</Protect>
//     <Protect kind="both" title>end of the sentence</Protect>    where the two areas overlap
//     <Protect kind="you" title>list</Protect>
//   </Protects>
//   <Situations><Situation icon title to>what happens</Situation></Situations>
// and the ones of its page Data protection (GDPR):
//   <FactCards><FactCard icon title>sentence</FactCard></FactCards>
//   <InEurope note><InEuropeFact icon title>end of the sentence</InEuropeFact></InEurope>
//   <AccessTeams title>list</AccessTeams>
//   <KeepFor time>a bold line, then a sentence</KeepFor>
// and the ones of its page Financial protections:
//   <Layers><Layer title to>when it protects the funds</Layer></Layers>     first the closest to the funds
//   <SafeBanks><SafeBank title>its group</SafeBank></SafeBanks>             repeats the sentence before it
//   <GuaranteeFund title to>
//     a sentence
//     <FundCase down="1 | 2" when amount>middle of the sentence</FundCase>  `down`: how many of the two banks failed
//   </GuaranteeFund>
// and the ones of its page Fraud obligations:
//   <ProtectionAreas><ProtectionArea tone icon title>
//     <AreaFact icon>text</AreaFact>, then a note
//   </ProtectionArea></ProtectionAreas>
//   <FakeAddresses real><FakeAddress title fakes="sw[-]an.io, sw[]n.io">note</FakeAddress></FakeAddresses>
//   <Goals><Goal tone icon title line>list</Goal></Goals>
//   <ArticleLinks><ArticleLink to>title</ArticleLink></ArticleLinks>
//   <StepCards><StepCard icon urgent>step</StepCard></StepCards>
//   <NeverAsk>a sentence, then a list</NeverAsk>
//   <Channels><Channel icon action to>the situation in bold, then what to do</Channel></Channels>
//   <EmailDraft to>list</EmailDraft>                           <NotCopied>advice</NotCopied> in a line stays out of the copy
//   <Recoveries><Recovery tone icon title tag>text</Recovery></Recoveries>
//   <WhatToSay><SayLine kind="do | never">line</SayLine></WhatToSay>
// and <LanguageLinks>list of links</LanguageLinks>, of the partial it shares with Common types of fraud,
// and the ones of that page:
//   <FraudDoors><FraudDoor tone icon title to="#section" urgent>line</FraudDoor></FraudDoors>
//   <Tricks><Trick icon title>text</Trick></Tricks>
//   <SideBySide>### Warning signs, <Signs>, ### Example, <Story></SideBySide>
//   <Signs>a list, then a note</Signs>
//   <Story icon>paragraphs, then <WhatToDo>what to do</WhatToDo></Story>
//   <Tips title>a list, then a note</Tips>
//   <NeverAsk title>, the same block with one line per thing
//   <ContactNames><ContactName icon title>channel</ContactName>, then <Technique icon title note>line</Technique></ContactNames>
//   <AttackSteps><AttackStep by="user | fraudster">step</AttackStep></AttackSteps>
//   <AccessFlow><AccessSide urgent title><AreaFact icon>line</AreaFact></AccessSide></AccessFlow>
//   <FakeEmail>the subject, the paragraphs with <RedFlag>words</RedFlag>, then <WhatToDo></FakeEmail>
// and the ones of its page Secure your integration:
//   <SectionDoors><SectionDoor icon to="#section">title of the section</SectionDoor></SectionDoors>
//   <YouMust>list</YouMust>                                                 obligations only, never advice
//   <DontAndMust><Donts title>list</Donts><YouMust>list</YouMust></DontAndMust>
//   <TokenCards><TokenCard tone icon title tag>text</TokenCard></TokenCards>
//   <Topics><Topic icon title>list</Topic></Topics>                         one long list, cut by topic
//   <Methods><Method>line</Method><Method fallback>line</Method></Methods>
//   <ActionTiles minutes>a sentence, then <ActionTile icon>action</ActionTile></ActionTiles>
//   <KeptApart><ApartSide tone title>list</ApartSide> twice, then <NeverMix title>text</NeverMix></KeptApart>
//   <Deadlines><Deadline level="1 | 2 | 3" title time>description</Deadline></Deadlines>
//   <ActNow><ActNowCase icon title>what to do</ActNowCase></ActNow>
// and the ones of its page Report a vulnerability:
//   <WhenToReport><Tips icon title>list</Tips><Donts title>list</Donts></WhenToReport>
//   <KeyToCopy title>a sentence, then the key in a code fence</KeyToCopy>
// Protections, Data protection, and Fraud obligations also draw blocks of src/components/blocks.
// Every one has a renderer in plugins/md-mirror/blocks/Protections.mjs. The
// styles are in src/css/ia-how.css, with the ones of How Swan works.

// ---------- who protects what: two areas that overlap on what is shared ----------
export function Protects({ children }) {
  return (
    <Block grid="pr-lap">
      <i className="pr-lap__a hw-party--swan" aria-hidden="true" />
      <i className="pr-lap__a pr-lap__a--you hw-party--you" aria-hidden="true" />
      {children}
    </Block>
  );
}
export function Protect({ kind, title, children }) {
  return (
    <div className={`pr-lap__p pr-lap__p--${kind} hw-party--${kind}`}>
      <IconTile name={kind} />
      <b>{title}</b>
      {kind === "both" ? <small>{children}</small> : children}
    </div>
  );
}

// ---------- what happens, and the page to open ----------
export const Situations = group("pr-list");
export function Situation({ icon, title, to, children }) {
  return (
    <Link className="pr-row" to={to}>
      <IconTile name={icon} size="s" />
      <span className="pr-row__t">
        <b>{children}</b>
        <small>{title}</small>
      </span>
      <Icon name="arrow" />
    </Link>
  );
}

// ---------- two facts, side by side ----------
export { TwoUp as FactCards, TwoUp as SafeBanks } from "@site/src/components/blocks/parts";
export function FactCard({ icon, title, children }) {
  return (
    <PartyCard kind="swan" icon={icon} title={title}>
      <div className="hw-party__d">{children}</div>
    </PartyCard>
  );
}

// ---------- what stays in Europe, and who can access it ----------
export function InEurope({ note, children }) {
  return (
    <Block grid="dp-eu">
      {children}
      <div className="dp-eu__n"><Icon name="globe" />{note}</div>
    </Block>
  );
}
export function InEuropeFact({ icon, title, children }) {
  return (
    <div className="dp-eu__f">
      <IconTile name={icon} />
      <b>{title}</b>
      <small>{children}</small>
    </div>
  );
}
export function AccessTeams({ title, children }) {
  return (
    <Block grid="dp-who">
      <b><Icon name="eye" />{title}</b>
      {children}
    </Block>
  );
}

// ---------- how long data is kept ----------
export function KeepFor({ time, children }) {
  return (
    <Block grid="dp-keep">
      <span className="dp-keep__t">{time}</span>
      <div>{children}</div>
    </Block>
  );
}

// ---------- the two layers around the funds, each a door to its section ----------
export function Layers({ children }) {
  return (
    <Block grid="fp-top">
      <div className="fp-rings" aria-hidden="true">
        <span className="fp-ring fp--2"><i className="fp-n">2</i></span>
        <span className="fp-ring fp--1"><i className="fp-n">1</i></span>
        <span className="fp-core"><Icon name="coins" />Funds</span>
      </div>
      <div className="fp-legs">
        {elements(children, Layer).map((layer, i) => React.cloneElement(layer, { key: i, n: i + 1 }))}
      </div>
    </Block>
  );
}
export function Layer({ n, title, to, children }) {
  return (
    <Link className={`fp-leg fp--${n}`} to={to}>
      <i className="fp-n">{n}</i>
      <span><b>{title}</b><small>{children}</small></span>
      <Icon name="arrow" />
    </Link>
  );
}

// ---------- the banks that hold the funds: a safe, never the "swan" icon ----------
export function SafeBank({ title, children }) {
  return (
    <div className="fp-bank">
      <IconTile name="safe" tone="swan" />
      <span><b>{title}</b>{children && <small>{children}</small>}</span>
    </div>
  );
}

// ---------- the fund, and what it protects when one or both banks fail ----------
export function GuaranteeFund({ title, to, children }) {
  return (
    <Block grid="fp-fund">
      <div className="fp-fund__h">
        <IconTile name="life" />
        <div>
          <b><Link to={to}>{title}</Link></b>
          {elements(children).filter((c) => c.type !== FundCase)}
        </div>
      </div>
      <div className="fp-cases">{elements(children, FundCase)}</div>
    </Block>
  );
}
export function FundCase({ down, when, amount, children }) {
  return (
    <div className="fp-case">
      <div className="fp-pair" aria-hidden="true">
        {[1, 2].map((bank) =>
          bank <= Number(down)
            ? <span key={bank} className="fp-off"><Icon name="safe" /></span>
            : <IconTile key={bank} name="safe" tone="swan" />
        )}
      </div>
      <b>{when}</b>{" "}
      <small>{children}</small>{" "}
      <strong>{amount}</strong>
    </div>
  );
}

// ---------- how Swan protects partners and users, area by area ----------
// `tone` takes the colour of a product area ("accounts", "payments", "users", "cards").
export const ProtectionAreas = group("fo-areas");
export function ProtectionArea({ tone, icon, title, children }) {
  return (
    <div className={`fo-area hw-a--${tone}`}>
      <div className="fo-area__h"><IconTile name={icon} size="s" /><b>{title}</b></div>
      <div className="fo-area__l">{children}</div>
    </div>
  );
}
export function AreaFact({ icon, children }) {
  return <div className="fo-fact"><IconTile name={icon} size="s" /><div>{children}</div></div>;
}

// ---------- the real address, then the fakes with their wrong characters marked ----------
const Address = ({ icon, children }) => <span className="fo-url"><Icon name={icon} /><span>{children}</span></span>;
// "sw[-]an.io" marks the "-"; "sw[]n.io" marks a gap, where a letter is missing.
const marked = (address) =>
  address.split(/(\[[^\]]*\])/).map((part, i) =>
    part.startsWith("[") ? <mark key={i} className={part === "[]" ? "is-gap" : undefined}>{part.slice(1, -1)}</mark> : part
  );
export function FakeAddresses({ real, children }) {
  return (
    <Block grid="fo-ads">
      <div className="fo-ad is-real"><b>The real address</b><Address icon="check">{real}</Address></div>
      {children}
    </Block>
  );
}
export function FakeAddress({ title, fakes, children }) {
  return (
    <div className="fo-ad">
      <b>{title}{children && <small>{children}</small>}</b>
      <span className="fo-ad__u">{fakes.split(", ").map((fake) => <Address key={fake} icon="cross">{marked(fake)}</Address>)}</span>
    </div>
  );
}

// ---------- goals, each beside its actions ----------
export const Goals = group("fo-goals");
export function Goal({ tone, icon, title, line, children }) {
  return (
    <div className={`fo-goal hw-a--${tone}`}>
      <div className="fo-goal__h"><IconTile name={icon} /><b>{title}</b><small>{line}</small></div>
      {children}
    </div>
  );
}
export const ArticleLinks = group("ls-two");
export function ArticleLink({ to, children }) {
  return <Link className="fo-art" to={to}><Icon name="doc" /><span>{children}</span><Icon name="arrow" /></Link>;
}
// One article in several languages: a list of links, drawn side by side.
export const LanguageLinks = group("fo-langs");

// ---------- steps in a row; `urgent` marks the one that can't wait, `title` is optional ----------
export function StepCards({ children }) {
  return (
    <div className="hw">
      <ol className="fo-path">
        {elements(children, StepCard).map((step, i) => React.cloneElement(step, { key: i, n: i + 1 }))}
      </ol>
    </div>
  );
}
export function StepCard({ n, icon, title, urgent, children }) {
  return (
    <li className={urgent ? "fo-urgent" : "hw-a--accounts"}>
      <span className="fo-path__h"><IconTile name={icon} /><i aria-hidden="true">{n}</i></span>
      <div>{title && <b className="fo-path__t">{title}</b>}{children}</div>
    </li>
  );
}
// A sentence, then the list of what never to ask for: chips, or one line each under a title.
export function NeverAsk({ title, children }) {
  return <Block grid={title ? "ft-list ft-never fo-urgent" : "fo-never fo-urgent"}>{title && <b>{title}</b>}{children}</Block>;
}

// ---------- the channel that matches the situation ----------
export const Channels = group("hw-three");
export function Channel({ icon, action, to, children }) {
  return (
    <div className="hw-party fo-channel fo-urgent">
      <IconTile name={icon} />
      {children}
      <GoLink to={to}>{action}</GoLink>
    </div>
  );
}

// ---------- an email to send: its address, and the list to fill in ----------
// The copy gives each line of the list without its full stop, then a colon to fill in.
const lineToFill = (li) => {
  const line = li.cloneNode(true);
  line.querySelectorAll("[data-not-copied]").forEach((advice) => advice.remove());
  return `- ${line.textContent.trim().replace(/\.$/, "")}: `;
};
export const NotCopied = ({ children }) => <span data-not-copied>{children}</span>;
export function EmailDraft({ to, children }) {
  const body = useRef(null);
  const outline = () => [...body.current.querySelectorAll("li")].map(lineToFill).join("\n");
  return (
    <Block grid="fo-mail">
      <div className="fo-mail__h"><Icon name="mail" /><span>To</span><Link to={`mailto:${to}`}>{to}</Link></div>
      <div className="fo-mail__b"><b>Include</b><div ref={body}>{children}</div></div>
      <div className="os-legal__f">
        <small>Paste the list in your email, then fill it in.</small>
        <CopyButton label="Copy the list" target={body} read={outline} />
      </div>
    </Block>
  );
}

// ---------- after a report: what Swan might do, and what to tell users ----------
const TaggedCard = ({ className = "", tone, icon, title, tag, children }) => (
  <div className={`hw-party fo-recovery hw-a--${tone} ${className}`}>
    <IconTile name={icon} />
    <b>{title}</b>
    <div className="hw-party__d">{children}</div>
    <span className="fo-tag">{tag}</span>
  </div>
);
export const Recoveries = group("ls-two");
export const Recovery = (props) => <TaggedCard {...props} />;
export const WhatToSay = group("fo-say");
export function SayLine({ kind, children }) {
  return <div className={`br--${kind === "never" ? "cant" : "can"}`}><Icon name={kind === "never" ? "cross" : "check"} /><span>{children}</span></div>;
}

// ---------- the types of fraud: a door to each ----------
export const FraudDoors = group("ls-two");
export function FraudDoor({ tone, icon, title, to, urgent, children }) {
  return (
    <Link className={`ft-door ${urgent ? "fo-urgent" : `hw-a--${tone}`}`} to={to}>
      <IconTile name={icon} size="s" />
      <span><b>{title}</b><small>{children}</small></span>
    </Link>
  );
}

// ---------- how a fraud works, one row per trick ----------
export const Tricks = group("ft-rows");
export const Trick = ({ icon, title, children }) => <IconLine icon={icon} title={title}>{children}</IconLine>;

// ---------- the warning signs beside an example; what to do ends the example ----------
// The headings stay in the page, so the table of contents and their anchors work.
export const SideBySide = group("ft-side");
export const Signs = group("ft-list ft-signs");
export const WhatToDo = ({ children }) => <div className="ft-do"><Icon name="check" /><div>{children}</div></div>;
// The children of a block, without what to do, then what to do.
const withAction = (children) => {
  const parts = elements(children);
  return [parts.filter((c) => c.type !== WhatToDo), parts.filter((c) => c.type === WhatToDo)];
};
export function Story({ icon, children }) {
  const [story, action] = withAction(children);
  return (
    <Block grid="ft-story">
      <div className="ft-story__t"><IconTile name={icon} size="s" /><div>{story}</div></div>
      {action}
    </Block>
  );
}
// A list in a box, under its title.
const ListBox = ({ className = "", icon, title, children }) => (
  <Block grid={`ft-list ft-tips ${className}`}>
    <div className="ft-tips__h"><IconTile name={icon} size="s" /><b>{title}</b></div>
    {children}
  </Block>
);
export const Tips = ({ icon = "shield", title, children }) => <ListBox icon={icon} title={title}>{children}</ListBox>;

// ---------- three ways to make contact, and the technique all three use ----------
export function ContactNames({ children }) {
  return (
    <Block>
      <div className="hw-three">{elements(children, ContactName)}</div>
      {elements(children, Technique)}
    </Block>
  );
}
export function ContactName({ icon, title, children }) {
  return <div className="hw-party ft-name hw-a--users"><IconTile name={icon} /><b>{title}</b><div className="hw-party__d">{children}</div></div>;
}
export function Technique({ icon, title, note, children }) {
  return <div className="ft-tech fo-urgent"><IconTile name={icon} size="s" /><div><b>{title}</b><div>{children}</div><small>{note}</small></div></div>;
}

// ---------- an attack, step by step: the user on one side, the fraudster on the other ----------
export function AttackSteps({ children }) {
  return (
    <Block grid="ft-lanes">
      <div className="ft-lanes__h">
        <span className="hw-a--users"><Icon name="user" />The user</span>
        <span className="fo-urgent"><Icon name="warn" />The fraudster</span>
      </div>
      <ol>{children}</ol>
    </Block>
  );
}
export const AttackStep = ({ by, children }) => <li className={by === "fraudster" ? "is-them fo-urgent" : "hw-a--users"}><div>{children}</div></li>;

// ---------- the ways in, then the damage ----------
export const AccessFlow = group("ft-flow");
export const AccessSide = ({ title, urgent, children }) => <div className={urgent ? "fo-urgent" : "hw-a--users"}><b>{title}</b>{children}</div>;

// ---------- a fraudulent email, its warning signs marked ----------
export function FakeEmail({ children }) {
  const [[subject, ...body], action] = withAction(children);
  return (
    <Block grid="ft-mail">
      <div className="ft-mail__h"><Icon name="mail" />{subject}</div>
      <div className="ft-mail__b">{body}</div>
      {action}
    </Block>
  );
}
export const RedFlag = ({ children }) => <mark className="ft-flag">{children}</mark>;

// ---------- the sections of a long page: a door to each ----------
export const SectionDoors = group("hw-three");
export function SectionDoor({ icon, to, children }) {
  return <Link className="ft-door si-door hw-a--accounts" to={to}><IconTile name={icon} size="s" /><b>{children}</b></Link>;
}

// ---------- obligations: this box always means "You must" ----------
export const YouMust = ({ children }) => <ListBox className="si-must" icon="check" title="You must:">{children}</ListBox>;
export const DontAndMust = group("si-pair");
export const Donts = ({ title, children }) => <ListBox className="si-dont" icon="cross" title={title}>{children}</ListBox>;

// ---------- the tokens: what each one is for, and how long it lasts ----------
export const TokenCards = group("hw-three");
export const TokenCard = (props) => <TaggedCard className="si-token" {...props} />;

// ---------- a long list, cut by topic ----------
export const Topics = group("ft-rows ft-list si-topics");
export const Topic = ({ icon, title, children }) => <IconLine icon={icon} title={title}>{children}</IconLine>;

// ---------- the methods to use, then the fallback ----------
export const Methods = group("fo-say si-methods");
export function Method({ fallback, children }) {
  return <div className={fallback ? "si-fallback" : "br--can"}><Icon name={fallback ? "undo" : "check"} /><span>{children}</span></div>;
}

// ---------- the actions that need more protection ----------
// `minutes` draws a clock. It repeats the sentence, so screen readers skip it.
export function ActionTiles({ minutes, children }) {
  return (
    <Block grid="si-acts">
      {minutes && <span className="si-clock" aria-hidden="true"><b>{minutes}</b>min</span>}
      <div>
        {elements(children).filter((c) => c.type !== ActionTile)}
        <ul>{elements(children, ActionTile)}</ul>
      </div>
    </Block>
  );
}
export const ActionTile = ({ icon, children }) => <li><Icon name={icon} /><span>{children}</span></li>;

// ---------- two sides, a lock between them, then what never crosses ----------
export function KeptApart({ children }) {
  const [one, other] = elements(children, ApartSide);
  return (
    <Block grid="si-apart">
      {one}
      <i aria-hidden="true"><Icon name="lock" /></i>
      {other}
      {elements(children, NeverMix)}
    </Block>
  );
}
export const ApartSide = ({ tone, title, children }) => <div className={`hw-a--${tone}`}><b>{title}</b>{children}</div>;
export const NeverMix = ({ title, children }) => <div className="si-never fo-urgent"><Icon name="cross" /><div><b>{title}</b>{children}</div></div>;

// ---------- how fast to fix, by severity: 1 is the worst ----------
export const Deadlines = group("hw-three");
export function Deadline({ level, title, time, children }) {
  return (
    <div className={`hw-party si-due si-due--${level}`}>
      <b>{title}</b>
      <small>Remediate within</small>
      <strong>{time}</strong>
      <div className="hw-party__d">{children}</div>
    </div>
  );
}

// ---------- something happened: what to do ----------
export const ActNow = group("ft-rows si-now fo-urgent");
export const ActNowCase = ({ icon, title, children }) => <IconLine icon={icon} title={title}>{children}</IconLine>;

// ---------- when to report, and when not to ----------
export const WhenToReport = group("ls-two rv-when");

// ---------- an encryption key: a button that copies it, and the key to open ----------
// The fence keeps the line breaks: a key copied without them isn't the same text.
export function KeyToCopy({ title, children }) {
  const key = useRef(null);
  const parts = elements(children);
  const fence = parts.pop();
  return (
    <Block grid="rv-key">
      <div className="rv-key__h">
        <IconTile name="mem" />
        <div><b>{title}</b><div>{parts}</div></div>
        <CopyButton label="Copy the key" target={key} />
      </div>
      <details>
        <summary>Show the key</summary>
        <pre ref={key} className="thin-scrollbar" tabIndex={0}>{fence.props.children.props.children.trim()}</pre>
      </details>
    </Block>
  );
}
