import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { render, normalizeAdmonitions } from "./mdToMarkdown.mjs";

// A render() that resolves partial imports from an in-memory map keyed by the
// absolute path the import resolves to (dir + relative specifier). Mirrors
// production: root is the docs content root (CWE-22 containment boundary).
function renderWith(source, files = {}, dir = "/repo/docs/x") {
  return render(source, {
    dir,
    root: "/repo/docs",
    readFile: (p) => {
      if (p in files) return files[p];
      throw new Error("no such file " + p);
    },
  });
}

describe("badge mappings", () => {
  it("maps every field-requirement / support badge to its text", () => {
    const out = render(
      "<Req /> <Opt /> <Cnd /> <NA /> <Yes /> <No /> <Supported /> <Unsupported />"
    );
    expect(out).toContain("Not applicable");
    expect(out).toContain("**(required)**");
    expect(out).toContain("(optional)");
    expect(out).toContain("Conditional");
    expect(out).toContain("Yes");
    expect(out).toContain("No");
    expect(out).toContain("Available");
    expect(out).toContain("Not available");
  });

  it("replaces badges inside GFM table cells", () => {
    const out = render("| f | v |\n|---|---|\n| `country` | <Req /> |");
    expect(out).toContain("`country`");
    expect(out).toContain("**(required)**");
    expect(out).not.toContain("<Req");
  });

  it("renders TableTip as a bold Tip: label, inline behind <br><br> in HTML table cells", () => {
    const out = render(
      "<table><tr><td>Step text<TableTip>Do [this](/guide) first.</TableTip></td></tr></table>"
    );
    expect(out).toContain("Step text<br><br>**Tip:** Do [this](/guide) first.");
    expect(out).not.toContain("<TableTip");
  });

  it("renders TableTip outside a table as its own paragraph", () => {
    const out = render("Before.\n\n<TableTip>Standalone advice.</TableTip>");
    expect(out).toContain("**Tip:** Standalone advice.");
    expect(out).not.toContain("<br>");
  });

  it("renders the lesson blocks as labels, lists and typed links", () => {
    const out = render(
      [
        "<InShort>",
        "",
        "- One key per request.",
        "",
        "</InShort>",
        "",
        "<DoAvoid>",
        "<Do>",
        "",
        "- Use a UUID.",
        "",
        "</Do>",
        "<Avoid>",
        "",
        "- Reuse a key.",
        "",
        "</Avoid>",
        "</DoAvoid>",
        "",
        "<TourStops>",
        '<TourStop to="/payments/guides/sandbox" title="Sandbox">Ten guides.</TourStop>',
        '<TourStop to="/users/concepts/user" title="Users" />',
        "</TourStops>",
        "",
        "<TypeLegend />",
        "",
        "<ProductDoors>",
        '<ProductDoor to="/accounts">Open accounts.</ProductDoor>',
        "</ProductDoors>",
      ].join("\n")
    );
    expect(out).toContain("**In short**");
    expect(out).toContain("One key per request.");
    expect(out).toContain("**Do**");
    expect(out).toContain("**Avoid**");
    expect(out).toContain("[Sandbox](/payments/guides/sandbox) (Guide): Ten guides.");
    expect(out).toContain("[Users](/users/concepts/user) (Concept)");
    expect(out).toContain("Page types:");
    expect(out).toContain(
      "[Accounts](/accounts): Open accounts. [Concepts](/accounts/concepts), [Guides](/accounts/guides), [Resources](/accounts/reference)."
    );
    expect(out).not.toMatch(/<(InShort|DoAvoid|Do|Avoid|TourStops?|TypeLegend|ProductDoors?)/);
  });

  it("renders the shortcuts band as its heading and a list of links, and the learning path card as its content", () => {
    const out = render(
      [
        "<Shortcuts>",
        "",
        "## Tools and lookups {#shortcuts}",
        "",
        '<Shortcut to="/build/tools/api-explorer" icon="explorer" title="API Explorer">Run queries in Sandbox</Shortcut>',
        '<Shortcut to="/build/integration-checklist" icon="checklist" title="Integration checklist" />',
        "",
        "</Shortcuts>",
        "",
        "<LearningPath>",
        "",
        "## Learning path {#in-this-section}",
        "",
        "Six chapters.",
        "",
        "</LearningPath>",
      ].join("\n")
    );
    expect(out).toContain("## Learning path");
    expect(out).toContain("## Tools and lookups");
    expect(out.indexOf("## Tools and lookups")).toBeLessThan(out.indexOf("## Learning path"));
    expect(out).toContain("Six chapters.");
    expect(out).toContain("- [API Explorer](/build/tools/api-explorer): Run queries in Sandbox");
    expect(out.split("[API Explorer](/build/tools/api-explorer)").length).toBe(2);
    expect(out).toContain("[Integration checklist](/build/integration-checklist)");
    expect(out).not.toMatch(/<(LearningPath|Shortcuts?)/);
  });

  it("renders the data model diagram as a list of links, and drops an old-id marker", () => {
    const out = render(['<span id="old-heading-id" className="ia-old-id" />', "", "## Heading", "", "<DataModel />"].join("\n"));
    expect(out).toContain("[Account holder](/accounts/concepts/account-holders) (Accounts): An onboarding creates");
    expect(out).toContain("[Card](/cards) (Cards)");
    expect(out).toMatch(/1\. Your user signs up with Swan/);
    expect(out).not.toMatch(/<DataModel|ia-old-id|<span/);
  });

  it("renders the blocks of How Swan works as titled lists", () => {
    const out = render(
      [
        '<Parties>',
        '<Party kind="you" title="You">Your product.</Party>',
        '</Parties>',
        "",
        '<UserConsent title="The last word">',
        "",
        "Needs [consent](/users/concepts/consent).",
        "",
        "</UserConsent>",
        "",
        "<Surfaces>",
        '<SurfaceGroup title="You work in">',
        '<Surface kind="api" title="API" to="/build">A full integration.</Surface>',
        '<Surface kind="dashboard" title="Dashboard" to="/x">Your workspace.</Surface>',
        "</SurfaceGroup>",
        "</Surfaces>",
        "",
        "<Environments>",
        '<Environment kind="sandbox" title="Sandbox">Fake money.</Environment>',
        '<Environment kind="live" title="Live">Real money.</Environment>',
        "</Environments>",
        "",
        "<NextDoors>",
        '<NextDoor audience="dev" title="Start building">',
        '<NextLink title="Quickstart" to="/q">Seven steps</NextLink>',
        "</NextDoor>",
        "</NextDoors>",
      ].join("\n")
    );
    expect(out).toContain("- **You**: Your product.");
    expect(out).toContain("**The last word**");
    expect(out).toContain("Needs [consent](/users/concepts/consent).");
    expect(out).toContain("**You work in**");
    expect(out).toContain("- [API](/build): A full integration.");
    expect(out).toContain("- [Dashboard](/x): Your workspace.");
    expect(out).toContain("**Sandbox**: Fake money.");
    expect(out).toContain("Nothing transfers between Sandbox and Live.");
    expect(out).toContain("**Developers: Start building**");
    expect(out).toContain("- [Quickstart](/q): Seven steps");
    expect(out).not.toMatch(/<(Part|User|Surf|Env|Next)/);
  });

  it("renders the blocks of Become a partner as titled lists", () => {
    const out = render(
      [
        "<QuestionCards>",
        '<QuestionCard icon="globe" title="Country coverage" to="/c">Where does Swan operate?</QuestionCard>',
        "</QuestionCards>",
        "",
        "<PartnerModel>",
        '<ModelParty kind="you" title="You" say="You sign with Swan.">Your product</ModelParty>',
        '<Contract between="you user" rate="1" title="Your terms">They set your rates.</Contract>',
        "</PartnerModel>",
        "",
        "<Rates>",
        '<Rate n="3" from="you" to="swan" what="Swan\'s services">your contract</Rate>',
        "</Rates>",
        "",
        "<Commitments>",
        '<Commitment between="you swan" title="Swan and you">',
        "",
        "- A [flat fee](/f).",
        "",
        "</Commitment>",
        "</Commitments>",
        "",
        "<Operations>",
        '<Operation icon="eye" title="Consult">',
        "",
        "- The account",
        "",
        "</Operation>",
        "</Operations>",
        "",
        '<CountryStep title="Where?">',
        '<CountryOption label="France" status="Intermediary" page="Orias" to="/o">You register.</CountryOption>',
        '<CountryOption label="Elsewhere" status="Agent" page="Status" to="/s">Nothing to do.</CountryOption>',
        "</CountryStep>",
      ].join("\n")
    );
    expect(out).toContain("- [Country coverage](/c): Where does Swan operate?");
    // two lists in a row alternate their bullets
    expect(out).toContain("* **You**: Your product. You sign with Swan.");
    expect(out).toContain("* **You and your users**: Your terms (rate 1). They set your rates.");
    expect(out).toContain("- **Rate 3**: you pay Swan. Swan's services, based on your contract.");
    expect(out).toContain("**Swan and you**");
    expect(out).toContain("- A [flat fee](/f).");
    expect(out).toContain("**Consult**");
    expect(out).toContain("- The account");
    expect(out).toContain("**Where?**");
    expect(out).toContain("- **France**: Intermediary. You register. [Orias](/o)");
    expect(out).toContain("- **Elsewhere**: Agent. Nothing to do. [Status](/s)");
    expect(out).not.toMatch(/<(Question|Partner|Model|Contract|Rate|Commit|Oper|Country)/);
  });

  it("renders the blocks of Country coverage as text, lists, and tables", () => {
    const out = render(
      [
        "<CoverageMap />",
        "",
        "<FeatureLines>",
        '<FeatureLine icon="card" title="Cards">Virtual and [physical](/p) cards.</FeatureLine>',
        "</FeatureLines>",
        "",
        "<CoverageTable />",
        "",
        "| Territory | Accounts |",
        "| --- | --- |",
        "| Mayotte | <Eligible /> |",
        "| Greenland | <Ineligible /> |",
        "| Dutch | <Available /> |",
        "",
        "<AddressExample>",
        '<AddressLine label="Country" on>France `FRA`</AddressLine>',
        "",
        "- Select France.",
        "",
        "</AddressExample>",
      ].join("\n")
    );
    expect(out).toContain("30 with accounts, 19 with cards, 6 with local IBANs, 19 with Apple Pay, and 15 with Google Pay.");
    expect(out).toContain("- **Cards**: Virtual and [physical](/p) cards.");
    expect(out).toMatch(/\| Belgium +\| Yes +\| Yes +\| `BE` +\| Yes +\| Yes +\|/);
    expect(out).toMatch(/\| Cyprus +\| Yes +\| Yes +\| No +\| Yes +\| No +\|/);
    expect(out).toMatch(/\| Mayotte +\| Eligible +\|/);
    expect(out).toMatch(/\| Greenland +\| Not eligible +\|/);
    expect(out).toMatch(/\| Dutch +\| Yes +\|/);
    expect(out).toContain("**Country**: France `FRA`");
    expect(out).toContain("Select France.");
    expect(out).not.toMatch(/<(Coverage|Feature|Address|Available|Eligible|Ineligible)/);
  });

  it("keeps every word of the blocks of Restricted businesses", () => {
    const out = render(
      [
        "<ReadingNotes>",
        '<Note icon="list">Use this list.</Note>',
        '<Note icon="warn" title="List may change" caution>Swan may update it.</Note>',
        "</ReadingNotes>",
        "",
        "<RestrictedActivities>",
        "",
        "- [Not supported](#no): Prohibited.",
        "",
        '<ActivityGroup kind="prohibited">',
        "",
        "## Not supported {#no}",
        "",
        '<ActivityCategory icon="crypto">',
        "",
        '<span id="old" className="ia-old-id" />',
        "",
        "### Crypto {#no-crypto}",
        "",
        "- Crypto ATMs: Machines.",
        "- Mixing",
        "",
        "</ActivityCategory>",
        "",
        "</ActivityGroup>",
        "",
        "</RestrictedActivities>",
        "",
        "<NoteCards>",
        '<Note icon="talk">Ask [Swan](/s).</Note>',
        "</NoteCards>",
      ].join("\n")
    );
    expect(out).toContain("Use this list.\n\n**List may change**: Swan may update it.");
    expect(out).toContain("- [Not supported](#no): Prohibited.");
    expect(out).toMatch(/## Not supported[^\n]*\n+(<[^\n]*\n+)?### Crypto[^\n]*\n\n- Crypto ATMs: Machines\.\n- Mixing/);
    expect(out).toContain("Ask [Swan](/s).");
    expect(out).not.toMatch(/<(Reading|Note|Restricted|Activity)/);
  });

  it("renders the blocks of License and regulatory status as titled lists", () => {
    const out = render(
      [
        "<PartDoors>",
        '<PartDoor kind="swan" title="Swan\'s part" to="#license">Holds the license.</PartDoor>',
        "</PartDoors>",
        "",
        '<LicenseCard title="E-money license" by="Held by Swan">',
        '<LicenseFact label="Overseen by" note="In English: Authority">The [ACPR](/a)</LicenseFact>',
        "</LicenseCard>",
        "",
        "<Roles>",
        '<Role kind="you" title="What you can do">',
        "",
        "- Prepare [orders](/o)",
        "",
        "</Role>",
        "</Roles>",
        "",
        "<StatusCards>",
        '<StatusCard flag="F" country="France" status="Intermediary" page="Orias" to="/o">You register.</StatusCard>',
        "</StatusCards>",
      ].join("\n")
    );
    expect(out).toContain("[Swan's part](#license): Holds the license.");
    expect(out).toContain("**E-money license**: Held by Swan");
    expect(out).toContain("**Overseen by**: The [ACPR](/a) (In English: Authority)");
    expect(out).toContain("**What you can do**");
    expect(out).toContain("Prepare [orders](/o)");
    expect(out).toContain("**France**: You'll operate as a **Intermediary**. You register. [Orias](/o)");
    expect(out).not.toMatch(/<(Part|License|Role|Status)/);
  });

  it("renders the blocks of Orias registration as lists, and the sentence to fill in as a quote", () => {
    const out = render(
      [
        "<OriasCard>",
        '<OriasFact label="What you become" note="Roughly, Agents">An **MOBSP**</OriasFact>',
        '<SwanHelp kind="cannot" title="What Swan can\'t do">',
        "",
        "- Complete the process for you.",
        "",
        "</SwanHelp>",
        "</OriasCard>",
        "",
        "<Waits>",
        '<Wait kind="you" title="A few hours">Your part</Wait>',
        "</Waits>",
        "",
        "<Lanes>",
        '<LaneStep kind="you" to="#info-1">Email Swan</LaneStep>',
        '<LaneStep kind="orias" to="#orias-review">Reviews</LaneStep>',
        "</Lanes>",
        "",
        "<ProofDocs>",
        '<ProofDoc icon="cert" from="swan" title="Mandate certificate" fr="Attestation de mandat">',
        "",
        "See [step 3.3](#registration-3).",
        "",
        "</ProofDoc>",
        "</ProofDocs>",
        "",
        "<ProofRoutes>",
        '<ProofRoute icon="school" title="Training" fr="Formation" proof="a certificate">',
        "",
        "- Reasonable length",
        "",
        "</ProofRoute>",
        "</ProofRoutes>",
        "",
        "<StepSide>",
        "<StepText>",
        "",
        "1. Read the box.",
        "",
        '<Answers from="2">',
        '<Answer choose="Accessoire">Secondary.</Answer>',
        '<Answer choose="Oui">Yes.</Answer>',
        "</Answers>",
        "",
        "4. Click **Next**.",
        "",
        "</StepText>",
        "<Shot>",
        "",
        "![A form](./form.png)",
        "",
        "</Shot>",
        "</StepSide>",
        "",
        "<Moments>",
        '<Moment kind="swan" title="Swan registers you">As an *MOBSP*.</Moment>',
        "</Moments>",
        "",
        '<HelpLine title="No updates?">Call [Orias](/o).</HelpLine>',
        "",
        "<FillIn>",
        "",
        '<Blank label="Your brand">MyBrand</Blank>, inscrit sous le numéro <Blank label="Orias number">XXXXX</Blank>.',
        "",
        "</FillIn>",
      ].join("\n")
    );
    expect(out).toContain("**What you become**: An **MOBSP** (Roughly, Agents)");
    expect(out).toContain("**What Swan can't do**");
    expect(out).toContain("**A few hours**: Your part");
    expect(out).toContain("1. **You**: [Email Swan](#info-1)");
    expect(out).toContain("2. **Orias**: [Reviews](#orias-review)");
    expect(out).toContain("**Mandate certificate** (Attestation de mandat), from Swan");
    expect(out).toContain("**Training** (Formation)");
    expect(out).toContain("Proof: a certificate");
    expect(out).toContain("2) Choose **Accessoire**: Secondary.");
    expect(out).toContain("3) Choose **Oui**: Yes.");
    expect(out).toContain("4. Click **Next**.");
    expect(out).toContain("![A form](");
    expect(out).toContain("**Swan registers you**. As an _MOBSP_.");
    expect(out).toContain("**No updates?** Call [Orias](/o).");
    expect(out).toContain("> MyBrand, inscrit sous le numéro XXXXX.");
    expect(out).not.toMatch(/<(Orias|Swan|Wait|Lane|Proof|Step|Shot|Answer|Moment|Help|Fill|Blank)/);
  });

  it("renders the blocks of Brand and communication rules as lists", () => {
    const out = render(
      [
        "<RuleSets>",
        '<RuleSet kind="cant" title="Can\'t" to="#restrictions">',
        "",
        "- Sell payment services",
        "",
        "</RuleSet>",
        "</RuleSets>",
        "",
        "<Mentions>",
        '<Mention kind="can" where="In your branding" rule="You don\'t have to">You might be [asked](/a).</Mention>',
        "</Mentions>",
        "",
        "<TellUsers>",
        '<Tell icon="lock" title="Privacy policy">Share it.</Tell>',
        '<Tell icon="stamp" title="Legal status" wide>',
        "",
        "Add this:",
        "",
        "- Postal address",
        "",
        "</Tell>",
        "</TellUsers>",
        "",
        "<Limits>",
        '<Limit icon="shield">',
        "",
        "**Manage it yourself**",
        "",
        "For example, [SCA](/s).",
        "",
        "<Allowed>You may help.</Allowed>",
        "",
        "</Limit>",
        "</Limits>",
        "",
        "<Wordings>",
        '<Wording kind="avoid" title="Your company">',
        "",
        "- Neobank",
        "",
        "</Wording>",
        '<Wording kind="use" title="You may use">',
        "",
        "- Payment account",
        "",
        "</Wording>",
        "</Wordings>",
        "",
        "<Abilities>",
        '<Ability icon="onb" title="Collect documents" sure="say so.">For example, [proof](/p).</Ability>',
        "</Abilities>",
        "",
        "<OfferExample>",
        '<OfferNote shows="More details">You can share details.</OfferNote>',
        "</OfferExample>",
        "",
        '<HelpLine title="Send it" icon="mail">Email us.</HelpLine>',
      ].join("\n")
    );
    expect(out).toContain("**[Can't](#restrictions)**\n\n- Sell payment services");
    expect(out).toContain("**In your branding: you don't have to**. You might be [asked](/a).");
    expect(out).toMatch(/\*\*Privacy policy\*\*\n\nShare it\./);
    expect(out).toMatch(/\*\*Legal status\*\*\n\nAdd this:\n\n- Postal address/);
    expect(out).toMatch(/\*\*Manage it yourself\*\*\n\nFor example, \[SCA\]\(\/s\)\.\n\nYou may help\./);
    expect(out).toMatch(/\*\*Your company, words to avoid\*\*\n\n- Neobank/);
    expect(out).toMatch(/\*\*You may use\*\*\n\n- Payment account/);
    expect(out).toContain("1. **Collect documents**: For example, [proof](/p). Make sure to say so.");
    expect(out).toContain('1. "More details": You can share details.');
    expect(out).toContain("**Send it**: Email us.");
    expect(out).not.toMatch(/<(Rule|Mention|Tell|Limit|Allowed|Wording|Abilit|Offer|Help)/);
  });

  it("renders the blocks of Protections as sentences and lists", () => {
    const out = render(
      [
        "<Protects>",
        '<Protect kind="swan" title="Swan protects">',
        "",
        "- Your funds",
        "",
        "</Protect>",
        '<Protect kind="both" title="Preventing fraud">is a shared responsibility</Protect>',
        "</Protects>",
        "",
        "<QuestionCards pairs>",
        '<QuestionCard icon="lock" title="Data protection" to="/d">How does Swan protect data?</QuestionCard>',
        "</QuestionCards>",
        "",
        "<Situations>",
        '<Situation icon="warn" title="Report fraud" to="/f#report">You suspect fraud</Situation>',
        "</Situations>",
        "",
        '<LinkBox icon="shield" title="Trust Center" action="Visit it" to="https://trust.swan.io/">Live information.</LinkBox>',
      ].join("\n")
    );
    expect(out).toContain("**Swan protects**:\n\n- Your funds");
    expect(out).toContain("**Preventing fraud** is a shared responsibility.");
    expect(out).toContain("- [Data protection](/d): How does Swan protect data?");
    // two lists in a row alternate their marker
    expect(out).toContain("* You suspect fraud: [Report fraud](/f#report)");
    expect(out).toContain("**Trust Center**: Live information. [Visit it](https://trust.swan.io/)");
    expect(out).not.toMatch(/<(Protect|Question|Situation|LinkBox)/);
  });

  it("renders the blocks of Data protection as sentences and lists", () => {
    const out = render(
      [
        "<FactCards>",
        '<FactCard icon="onb" title="A requirement">Swan has to [verify](/v) it.</FactCard>',
        "</FactCards>",
        "",
        '<InEurope note="Never outside of Europe.">',
        '<InEuropeFact icon="lock" title="Encrypted">in Swan\'s systems</InEuropeFact>',
        "</InEurope>",
        "",
        '<AccessTeams title="Only these teams">',
        "",
        "- Swan teams",
        "",
        "</AccessTeams>",
        "",
        '<KeepFor time="5 years">',
        "",
        "**after an [account is closed](/c)**",
        "",
        "Required by law.",
        "",
        "</KeepFor>",
      ].join("\n")
    );
    expect(out).toContain("**A requirement**: Swan has to [verify](/v) it.");
    expect(out).toContain("- Encrypted in Swan's systems\n\nNever outside of Europe.");
    expect(out).toContain("Only these teams:\n\n- Swan teams");
    expect(out).toContain("**5 years** **after an [account is closed](/c)**\n\nRequired by law.");
    expect(out).not.toMatch(/<(Fact|InEurope|Access|Keep)/);
  });

  it("renders the blocks of Financial protections, with the banks named once", () => {
    const out = render(
      [
        "<Layers>",
        '<Layer title="Safeguarding accounts" to="#one">If Swan goes bankrupt</Layer>',
        '<Layer title="Crisis operator" to="#two">If a bank goes bankrupt</Layer>',
        "</Layers>",
        "",
        "Funds are at Bank A and Bank B.",
        "",
        "<SafeBanks>",
        '<SafeBank title="Bank A" />',
        '<SafeBank title="Bank B">Its group</SafeBank>',
        "</SafeBanks>",
        "",
        '<GuaranteeFund title="The fund" to="https://fund.example/">',
        "",
        "It's a *French* fund.",
        "",
        '<FundCase down="1" when="If a bank goes bankrupt," amount="up to €100,000">the fund protects each account holder for</FundCase>',
        '<FundCase down="2" when="If both go bankrupt," amount="up to €200,000">the fund protects each account holder for</FundCase>',
        "",
        "</GuaranteeFund>",
      ].join("\n")
    );
    expect(out).toContain("1. [Safeguarding accounts](#one): If Swan goes bankrupt\n2. [Crisis operator](#two): If a bank goes bankrupt");
    expect(out.match(/Bank A/g)).toHaveLength(1);
    expect(out).toContain("[The fund](https://fund.example/)\n\nIt's a _French_ fund.");
    expect(out).toContain("- If a bank goes bankrupt, the fund protects each account holder for **up to €100,000**.");
    expect(out).toContain("- If both go bankrupt, the fund protects each account holder for **up to €200,000**.");
    expect(out).not.toMatch(/<(Layer|SafeBank|GuaranteeFund|FundCase)/);
  });

  it("renders the blocks of Fraud obligations", () => {
    const out = render(
      [
        "<ProtectionAreas>",
        '<ProtectionArea tone="accounts" icon="talk" title="Contact">',
        '<AreaFact icon="call">**No calls**.</AreaFact>',
        '<AreaFact icon="mail">Tickets.</AreaFact>',
        "",
        "*A note.*",
        "",
        "</ProtectionArea>",
        "</ProtectionAreas>",
        "",
        '<FakeAddresses real="swan.io">',
        '<FakeAddress title="Missing letters" fakes="sw[]n.io" />',
        `<FakeAddress title="Lookalike characters" fakes="swan.i[0], sw[-]an.io">such as a "0"</FakeAddress>`,
        "</FakeAddresses>",
        "",
        "<Goals>",
        '<Goal tone="users" icon="warn" title="Make it easy" line="The sooner, the better.">',
        "",
        "- One action.",
        "",
        "</Goal>",
        "</Goals>",
        "",
        "<StepCards>",
        '<StepCard icon="lock">**Secure** it.</StepCard>',
        '<StepCard icon="warn" urgent>[Report](#report) it.</StepCard>',
        "</StepCards>",
        "",
        "<Channels>",
        '<Channel icon="user" action="File a dispute" to="https://form.example/">',
        "",
        "**A victim**",
        "",
        "File a [dispute](https://form.example/).",
        "",
        "</Channel>",
        "</Channels>",
        "",
        '<EmailDraft to="a@b.example">',
        "",
        "- What happened",
        "",
        "</EmailDraft>",
        "",
        "<Recoveries>",
        '<Recovery tone="cards" icon="card" title="For card payments" tag="Not guaranteed">Swan might start one.</Recovery>',
        "</Recoveries>",
      ].join("\n")
    );
    expect(out).toContain("**Contact**:\n\n- **No calls**.\n- Tickets.\n\n_A note._");
    expect(out).toContain("- Missing letters: `swn.io` instead of `swan.io`");
    expect(out).toContain('- Lookalike characters, such as a "0": `swan.i0` or `sw-an.io` instead of `swan.io`');
    expect(out).toContain("**Make it easy**. The sooner, the better.\n\n- One action.");
    expect(out).toContain("1. **Secure** it.\n2. [Report](#report) it.");
    expect(out).toContain("- **A victim**: File a [dispute](https://form.example/).");
    expect(out).toContain("Email [a@b.example](mailto:a@b.example) and include:");
    expect(out).toContain("* **For card payments**: Swan might start one. Not guaranteed.");
    expect(out).not.toMatch(/<(ProtectionArea|AreaFact|FakeAddress|Goal|StepCard|Channel|EmailDraft|Recover)/);
  });

  it("renders the blocks of Common types of fraud", () => {
    const out = render(
      [
        "<FraudDoors>",
        '<FraudDoor tone="cards" icon="card" title="Card" to="#card">They steal cards</FraudDoor>',
        "</FraudDoors>",
        "",
        "<SideBySide>",
        "",
        "### Warning signs {#signs}",
        "",
        "<Signs>",
        "",
        "- A sign",
        "",
        "A note.",
        "",
        "</Signs>",
        "",
        "### Example {#example}",
        "",
        '<Story icon="call">',
        "",
        "A user receives a call.",
        "",
        "<WhatToDo>Hang up.</WhatToDo>",
        "",
        "</Story>",
        "",
        "</SideBySide>",
        "",
        '<NeverAsk title="Never">',
        "",
        "- A code",
        "",
        "</NeverAsk>",
        "",
        "<ContactNames>",
        '<ContactName icon="mail" title="Phishing">Email</ContactName>',
        '<Technique icon="user" title="Spoofing" note="All use it.">Fake sender</Technique>',
        "</ContactNames>",
        "",
        "<AttackSteps>",
        '<AttackStep by="user">A click.</AttackStep>',
        '<AttackStep by="fraudster">A call.</AttackStep>',
        "</AttackSteps>",
        "",
        "<AccessFlow>",
        '<AccessSide urgent title="They can:">',
        '<AreaFact icon="pay">Make **payments**</AreaFact>',
        "</AccessSide>",
        "</AccessFlow>",
        "",
        "<FakeEmail>",
        "",
        "Subject: <RedFlag>Urgent</RedFlag> matter",
        "",
        "Pay <RedFlag>now</RedFlag>.",
        "",
        "<WhatToDo>Don't reply.</WhatToDo>",
        "",
        "</FakeEmail>",
        "",
        '<Tips title="Tips">',
        "",
        "- One tip.",
        "",
        "</Tips>",
      ].join("\n")
    );
    expect(out).toContain("- [Card](#card): They steal cards");
    expect(out).toContain("### Warning signs\n\n- A sign\n\nA note.\n\n### Example\n\nA user receives a call.\n\nHang up.");
    expect(out).toContain("**Never**\n\n- A code");
    expect(out).toMatch(/[-*] \*\*Phishing\*\*: Email\n[-*] \*\*Spoofing\*\*: Fake sender\n\nAll use it\./);
    expect(out).toContain("1. A click.\n2. A call.");
    expect(out).toMatch(/They can:\n\n[-*] Make \*\*payments\*\*/);
    expect(out).toContain("> Subject: Urgent matter\n>\n> Pay now.\n\nDon't reply.");
    expect(out).toContain("**Tips**\n\n- One tip.");
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Secure your integration", () => {
    const out = render(
      [
        "<SectionDoors>",
        '<SectionDoor icon="bug" to="#patch">Patch</SectionDoor>',
        "</SectionDoors>",
        "",
        "<DontAndMust>",
        '<Donts title="Don\'t embed secrets in:">',
        "",
        "- Logs",
        "",
        "</Donts>",
        "<YouMust>",
        "",
        "- Restrict access.",
        "",
        "</YouMust>",
        "</DontAndMust>",
        "",
        "<TokenCards>",
        '<TokenCard tone="users" icon="user" title="User tokens" tag="Single-use">Store each one.</TokenCard>',
        "</TokenCards>",
        "",
        "<Topics>",
        '<Topic icon="warn" title="Errors">',
        "",
        "- Hide them.",
        "",
        "</Topic>",
        "</Topics>",
        "",
        "<Methods>",
        "<Method>Use passkeys.</Method>",
        "<Method fallback>Use codes.</Method>",
        "</Methods>",
        "",
        '<ActionTiles minutes="5">',
        "",
        "A **five-minute** timeout:",
        "",
        '<ActionTile icon="pay">Send payments</ActionTile>',
        '<ActionTile icon="card">Manage cards</ActionTile>',
        "</ActionTiles>",
        "",
        "<KeptApart>",
        '<ApartSide tone="users" title="Before">',
        "",
        "- Testing",
        "",
        "</ApartSide>",
        '<NeverMix title="Never mix">',
        "",
        "Don't use Live data.",
        "",
        "</NeverMix>",
        "</KeptApart>",
        "",
        "<Deadlines>",
        '<Deadline level="1" title="Critical" time="14 days">Full control.</Deadline>',
        "</Deadlines>",
        "",
        "<ActNow>",
        '<ActNowCase icon="mem" title="Rotate">',
        "",
        "Rotate them.",
        "",
        "</ActNowCase>",
        "</ActNow>",
      ].join("\n")
    );
    expect(out).toContain("- [Patch](#patch)");
    expect(out).toMatch(/Don't embed secrets in:\n\n[-*] Logs\n\nYou must:\n\n[-*] Restrict access\./);
    expect(out).toContain("**User tokens**: Store each one. Single-use.");
    expect(out).toMatch(/\*\*Errors\*\*\n\n[-*] Hide them\./);
    expect(out).toContain("Use passkeys. Use codes.");
    expect(out).toMatch(/A \*\*five-minute\*\* timeout:\n\n[-*] Send payments\n[-*] Manage cards/);
    expect(out).toContain("**Never mix**\n\nDon't use Live data.");
    expect(out).not.toContain("Testing");
    expect(out).toContain("**Critical**, remediate within 14 days: Full control.");
    expect(out).toContain("**Rotate**\n\nRotate them.");
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Report a vulnerability, the key with its line breaks", () => {
    const out = render(
      [
        "<WhenToReport>",
        '<Tips icon="check" title="Please file a report if...">',
        "",
        "- You found one.",
        "",
        "</Tips>",
        '<Donts title="Please don\'t file a report if...">',
        "",
        "- You need help.",
        "",
        "</Donts>",
        "</WhenToReport>",
        "",
        '<KeyToCopy title="Encryption key">',
        "",
        "Use this key.",
        "",
        "```text",
        "-----BEGIN KEY-----",
        "",
        "ab+/1",
        "=cd2",
        "-----END KEY-----",
        "```",
        "",
        "</KeyToCopy>",
      ].join("\n")
    );
    expect(out).toMatch(/\*\*Please file a report if\.\.\.\*\*\n\n[-*] You found one\.\n\n\*\*Please don't file a report if\.\.\.\*\*\n\n[-*] You need help\./);
    expect(out).toContain("**Encryption key**\n\nUse this key.\n\n```text\n-----BEGIN KEY-----\n\nab+/1\n=cd2\n-----END KEY-----\n```");
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Choose your integration", () => {
    const out = render(
      [
        "<Ways>",
        '<Way kind="web" title="No-code" to="#no-code">Ready-made</Way>',
        "<AlsoUse>You'll also use the **Dashboard**.</AlsoUse>",
        "</Ways>",
        "",
        '<Customization title="Customization">',
        "",
        "One accent color.",
        "",
        "</Customization>",
        "",
        "<Reasons>",
        '<Reason icon="pen">You need to **customize**.</Reason>',
        "</Reasons>",
        "",
        "<TechStacks>",
        "<TechStack>",
        "",
        "### Frontend {#front}",
        "",
        '<Tech title="React" to="https://react.dev/">UI library</Tech>',
        '<Tech title="URQL" to="https://urql.dev/">GraphQL client</Tech>',
        "",
        "</TechStack>",
        "</TechStacks>",
        "",
        "<MethodTable>",
        "",
        "| Priority | Method |",
        "| --- | --- |",
        "| **Quick** | [Full API](#full-api) |",
        "",
        "</MethodTable>",
      ].join("\n")
    );
    expect(out).toMatch(/[-*] \[No-code\]\(#no-code\): Ready-made\n\nYou'll also use the \*\*Dashboard\*\*\./);
    expect(out).toContain("**Customization**\n\nOne accent color.");
    expect(out).toMatch(/[-*] You need to \*\*customize\*\*\./);
    expect(out).toMatch(/### Frontend\n\n[-*] \[React\]\(https:\/\/react\.dev\/\): UI library\n[-*] \[URQL\]/);
    expect(out).toMatch(/\| \*\*Quick\*\* +\| \[Full API\]\(#full-api\) \|/);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Sandbox quickstart", () => {
    const out = render(
      [
        "<StepParts>",
        '<StepPart icon="mem" title="Get in" from="1">',
        '<StepLink to="#one">Step one</StepLink>',
        "</StepPart>",
        '<StepPart icon="pen" title="Set up" from="2">',
        '<StepLink to="#two">Step two</StepLink>',
        '<StepLink to="#three">Step three</StepLink>',
        "</StepPart>",
        "</StepParts>",
        "",
        "<PhoneLogin>",
        "",
        "Use your **phone**.",
        "",
        "</PhoneLogin>",
        "",
        "<StepCards>",
        '<StepCard icon="coins">',
        "",
        "Credit your account.",
        "",
        "[Simulate](/s) it.",
        "",
        "</StepCard>",
        "</StepCards>",
        "",
        "<SiteCards>",
        '<SiteCard icon="code" title="API Reference" to="https://api.example/">Review the types.</SiteCard>',
        "</SiteCards>",
      ].join("\n")
    );
    expect(out).toMatch(/\*\*Get in\*\*\n\n1\. \[Step one\]\(#one\)\n\n\*\*Set up\*\*\n\n2\. \[Step two\]\(#two\)\n3\. \[Step three\]\(#three\)/);
    expect(out).toContain("Use your **phone**.");
    expect(out).toMatch(/1\. Credit your account\. \[Simulate\]\(\/s\) it\./);
    expect(out).toMatch(/[-*] \[API Reference\]\(https:\/\/api\.example\/\): Review the types\./);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Your project", () => {
    const out = render(
      [
        "<ProjectUse>",
        '<ProjectSide kind="you">**Partners** have projects.</ProjectSide>',
        '<ProjectSide kind="user">**Users** belong to projects.</ProjectSide>',
        '<AlsoUse icon="lock">See [SSO](/sso).</AlsoUse>',
        "</ProjectUse>",
        "",
        "<TextMessages>",
        '<TextMessage permission="canViewAccount">',
        "",
        "Payment **rejected**",
        "",
        "Your payment was rejected.",
        "",
        "</TextMessage>",
        "<TextMessage>",
        "",
        "Card [canceled](/c)",
        "",
        "Please order a new card.",
        "",
        "</TextMessage>",
        "</TextMessages>",
      ].join("\n")
    );
    expect(out).toContain("**Partners** have projects.\n\n**Users** belong to projects.\n\nSee [SSO](/sso).");
    expect(out).toMatch(/[-*] Payment \*\*rejected\*\*: Your payment was rejected\. \(permission required: `canViewAccount`\)\n[-*] Card \[canceled\]\(\/c\): Please order a new card\. \(permission required: _None_\)/);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Activate your project", () => {
    const out = render(
      [
        '<ProgressBox title="Activation progress">',
        "<StepText>",
        "",
        "Click **Activate**.",
        "",
        "</StepText>",
        "",
        "![The button](https://img.example/b.png)",
        "",
        "</ProgressBox>",
        "",
        "<OnDashboard>Go to **Activate** > **Talk**.</OnDashboard>",
        "",
        "<OnDashboard missing>Not on the list.</OnDashboard>",
        "",
        "<TaskTiles>",
        '<TaskTile icon="pen">[Design](/d)</TaskTile>',
        '<TaskTile icon="card">Issue a card</TaskTile>',
        "</TaskTiles>",
        "",
        "<PartySides>",
        '<PartySide kind="swan" title="Swan">Reviews it.</PartySide>',
        '<PartySide kind="you" title="You">',
        "",
        "1. Open **Branding**.",
        "",
        "</PartySide>",
        '<PartyResult icon="rocket">Both are needed.</PartyResult>',
        "</PartySides>",
        "",
        '<EmailDraft to="a@b.example">',
        "",
        "- Your offer. <NotCopied>Review the [guidelines](/g).</NotCopied>",
        "",
        "</EmailDraft>",
      ].join("\n")
    );
    expect(out).toContain("**Activation progress**\n\nClick **Activate**.\n\n![The button](https://img.example/b.png)");
    expect(out).toMatch(/Go to \*\*Activate\*\* \\?> \*\*Talk\*\*\.\n\nNot on the list\./);
    expect(out).toMatch(/[-*] \[Design\]\(\/d\)\n[-*] Issue a card/);
    expect(out).toContain("**Swan**\n\nReviews it.\n\n**You**\n\n1. Open **Branding**.\n\nBoth are needed.");
    expect(out).toMatch(/[-*] Your offer\. Review the \[guidelines\]\(\/g\)\./);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Run your operations", () => {
    const out = render(
      [
        "<GuideRows>",
        '<GuideRow icon="grid" title="Navigate" to="/n">The four sections.</GuideRow>',
        '<GuideRow icon="shield" title="Respond to fraud" to="/f" urgent>How to secure a user.</GuideRow>',
        "</GuideRows>",
      ].join("\n")
    );
    expect(out).toMatch(/[-*] \[Navigate\]\(\/n\): The four sections\.\n[-*] \[Respond to fraud\]\(\/f\): How to secure a user\./);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Navigate your Dashboard", () => {
    const out = render(
      [
        "<DashboardSections>",
        '<DashboardSection icon="grid" title="Data" to="#data">Daily work</DashboardSection>',
        '<DashboardSection title="Toggle">Switch</DashboardSection>',
        "</DashboardSections>",
        "",
        "<RoleCards>",
        '<RoleCard kind="you" title="You">',
        "",
        "- Branding",
        "",
        "</RoleCard>",
        "</RoleCards>",
        "",
        "<SettingOwners>",
        '<SettingOwner kind="user" icon="code" title="Developers">',
        '<Setting title="Redirect URIs">The URLs</Setting>',
        "</SettingOwner>",
        "</SettingOwners>",
        "",
        "<ActionPaths>",
        '<ActionPath action="Cancel" to="/c">**Data** > open it with the status `Upcoming` > **Cancel**</ActionPath>',
        '<ActionPath action="Track">**Data** > select the user</ActionPath>',
        "</ActionPaths>",
        "",
        "<ReadingNotes list>",
        '<Note icon="undo" caution>One.</Note>',
        '<Note icon="user" caution>Two.</Note>',
        "</ReadingNotes>",
        "",
        "<SupportLists>",
        '<SupportList icon="doc" title="Include in your request:">',
        "",
        "- Account ID",
        "",
        "</SupportList>",
        "</SupportLists>",
      ].join("\n")
    );
    expect(out).toMatch(/[-*] \[Data\]\(#data\): Daily work\n[-*] \*\*Toggle\*\*: Switch/);
    expect(out).toMatch(/\*\*You\*\*\n\n[-*] Branding/);
    expect(out).toMatch(/\*\*Developers\*\*\n\n[-*] \*\*Redirect URIs\*\*: The URLs/);
    expect(out).toMatch(/[-*] \[Cancel\]\(\/c\): \*\*Data\*\* > open it with the status `Upcoming` > \*\*Cancel\*\*\n[-*] Track: \*\*Data\*\* > select the user/);
    expect(out).toMatch(/[-*] One\.\n[-*] Two\./);
    expect(out).toMatch(/\*\*Include in your request:\*\*\n\n[-*] Account ID/);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Single sign-on", () => {
    const out = render(
      [
        "<StepCards>",
        '<StepCard icon="lock" title="Your IdP">The user signs in.</StepCard>',
        "</StepCards>",
        "",
        "<NameChips>",
        "",
        "- Okta",
        "- OneLogin",
        "",
        '<AlsoUse icon="code">Or a custom one.</AlsoUse>',
        "</NameChips>",
        "",
        "<StepLine>",
        '<StepLink to="#a">Invite</StepLink>',
        '<StepLink to="#b">Test</StepLink>',
        "</StepLine>",
        "",
        "<SessionViews>",
        '<SessionView kind="user" icon="phone" title="Team">Lists users.</SessionView>',
        "</SessionViews>",
        "",
        "<Fixes>",
        '<Fix icon="lock" title="No sign-in">Check the domain. <BackTo>[Step 3](#a) [Step 4](#b)</BackTo></Fix>',
        "</Fixes>",
      ].join("\n")
    );
    expect(out).toMatch(/1\. \*\*Your IdP\*\*: The user signs in\./);
    expect(out).toMatch(/[-*] Okta\n[-*] OneLogin\n\nOr a custom one\./);
    expect(out).toMatch(/1\. \[Invite\]\(#a\)\n2\. \[Test\]\(#b\)/);
    expect(out).toMatch(/[-*] \*\*Team\*\*: Lists users\./);
    expect(out).toMatch(/[-*] \*\*No sign-in\*\*: Check the domain\. \(\[Step 3\]\(#a\) \[Step 4\]\(#b\)\)/);
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Respond to a fraud report", () => {
    const out = render(
      [
        "<ActionRows>",
        '<ActionRow icon="ban">**Stop** now.</ActionRow>',
        '<ActionRow icon="card">**Block** the card.</ActionRow>',
        "</ActionRows>",
        "",
        "<CallerRules>",
        '<SayLine kind="never">**Don\'t share** anything.</SayLine>',
        "</CallerRules>",
        "",
        '<MessageDraft foot="Replace the words in brackets.">',
        "",
        "Hello <Blank>[First name]</Blank>,",
        "",
        "To do:",
        "",
        "- One.",
        "- Two.",
        "",
        "Kind regards,<br />",
        "<Blank>[Name]</Blank>",
        "",
        "</MessageDraft>",
      ].join("\n")
    );
    expect(out).toMatch(/1\. \*\*Stop\*\* now\.\n2\. \*\*Block\*\* the card\./);
    expect(out).toMatch(/[-*] \*\*Don't share\*\* anything\./);
    expect(out).toContain("```text\nHello [First name],\n\nTo do:\n- One.\n- Two.\n\nKind regards,\n[Name]\n```");
    expect(out).not.toMatch(/<[A-Z]/);
  });

  it("renders the blocks of Get help", () => {
    const out = render(
      [
        "<GuideRows>",
        '<GuideRow icon="chat" title="Talk" to="https://a.io/t" address="a.io/t">Sales questions.</GuideRow>',
        "</GuideRows>",
        "",
        "<HelpCards>",
        '<HelpCard icon="pulse" title="Status" to="https://s.io/" address="s.io">Incidents.</HelpCard>',
        '<HelpCard icon="map" title="Roadmap" to="https://r.io/" address="r.io">What is next.</HelpCard>',
        "</HelpCards>",
      ].join("\n")
    );
    expect(out).toMatch(/[-*] \[Talk\]\(https:\/\/a\.io\/t\): Sales questions\./);
    expect(out).toMatch(/[-*] \[Status\]\(https:\/\/s\.io\/\): Incidents\.\n[-*] \[Roadmap\]\(https:\/\/r\.io\/\): What is next\./);
    expect(out).not.toMatch(/<[A-Za-z]/);
  });

  it("has an outline for every country of the coverage map", () => {
    const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../src/components/CountryCoverage/${f}.json`, import.meta.url), "utf8"));
    const codes = read("countries").map((c) => c.code).sort();
    expect(Object.keys(read("outlines").lands).sort()).toEqual(codes);
  });

  it("renders the legends as plain prose, not a component", () => {
    const out = render("<FieldRequirementsLegend />\n\n<SupportStatusLegend />");
    expect(out).toContain("Field requirements:");
    expect(out).toContain("Support status:");
    expect(out).not.toContain("Legend />");
  });
});

describe("Tabs -> H2 sections", () => {
  it("turns each TabItem label into an H2 followed by its content", () => {
    const out = render(
      `<Tabs>\n<TabItem value="a" label="Dashboard">First body.</TabItem>\n<TabItem value="b" label="API">Second body.</TabItem>\n</Tabs>`
    );
    expect(out).toContain("## Dashboard");
    expect(out).toContain("First body.");
    expect(out).toContain("## API");
    expect(out).toContain("Second body.");
    expect(out).not.toContain("<TabItem");
  });

  it("prepends a non-heading lead-in so tabs read as alternatives", () => {
    const out = render(
      `<Tabs>\n<TabItem value="a" label="Dashboard">First body.</TabItem>\n<TabItem value="b" label="API">Second body.</TabItem>\n</Tabs>`
    );
    // Lead-in names the choice and counts the options.
    expect(out).toContain("_Choose one of the following 2 options:_");
    // Both tabs still emit as H2.
    expect(out).toContain("## Dashboard");
    expect(out).toContain("## API");
    // The lead-in line itself must not be a heading (keeps it out of the TOC).
    const leadIn = out
      .split("\n")
      .find((l) => l.includes("Choose one of the following"));
    expect(leadIn).toBeDefined();
    expect(leadIn.startsWith("#")).toBe(false);
  });

  it("omits the lead-in for a single tab (not a choice)", () => {
    const out = render(`<Tabs>\n<TabItem value="a" label="Only">Body.</TabItem>\n</Tabs>`);
    expect(out).toContain("## Only");
    expect(out).not.toContain("Choose one of the following");
  });
});

describe("explorer badge decoding", () => {
  it("decodes the ?query= base64 into a graphql fence (both <a> and markdown links)", () => {
    const q = Buffer.from("query { me { id } }").toString("base64");
    const href = `https://explorer.swan.io?query=${q}&tab=api`;

    const fromAnchor = render(`<a href="${href}" className="explorer-badge">Open</a>`);
    expect(fromAnchor).toContain("[Open in API Explorer](https://explorer.swan.io?query=");
    expect(fromAnchor).toContain("```graphql");
    expect(fromAnchor).toContain("query { me { id } }");

    const fromMarkdown = render(`See the [example](${href}).`);
    expect(fromMarkdown).toContain("query { me { id } }");
  });

  it("handles &tab=test-api too", () => {
    const q = Buffer.from("mutation { x }").toString("base64");
    const out = render(`<a href="https://explorer.swan.io?query=${q}&tab=test-api">Try</a>`);
    expect(out).toContain("mutation { x }");
  });
});

describe("admonitions -> GFM alerts", () => {
  it("maps types and preserves the space-form title", () => {
    const out = render(":::warning Heads up\nBe careful here.\n:::");
    expect(out).toContain("> [!WARNING]");
    expect(out).toContain("**Heads up**");
    expect(out).toContain("Be careful here.");
    expect(out).not.toContain(":::");
  });

  it("maps :::success to [!TIP] and :::danger to [!CAUTION]", () => {
    expect(render(":::success Yay\nDone.\n:::")).toContain("> [!TIP]");
    expect(render(":::danger Stop\nNo.\n:::")).toContain("> [!CAUTION]");
  });
});

describe("definition partials -> blockquote", () => {
  it("wraps a _shared/definitions partial in a blockquote", () => {
    const defPath = "/repo/docs/_shared/definitions/_account.mdx";
    const out = renderWith(
      "import AccountDefinition from '../_shared/definitions/_account.mdx';\n\n<AccountDefinition />",
      { [defPath]: "A Swan account holds euros." },
      "/repo/docs/accounts"
    );
    expect(out).toContain("> A Swan account holds euros.");
  });
});

describe("path-traversal guard (CWE-22)", () => {
  it("refuses partials that resolve outside the content root", () => {
    const escaped = "/repo/secrets/_creds.mdx";
    const out = renderWith(
      "import Creds from '../../secrets/_creds.mdx';\n\n<Creds />",
      { [escaped]: "TOP-SECRET" },
      "/repo/docs/accounts"
    );
    expect(out).not.toContain("TOP-SECRET");
    expect(out).toContain("<!-- partial outside content root: _creds.mdx -->");
  });
});

describe("recursive partial resolution", () => {
  it("inlines a partial that itself imports another partial", () => {
    const aPath = "/repo/docs/x/_a.mdx";
    const bPath = "/repo/docs/x/_b.mdx";
    const out = renderWith(
      "import A from './_a.mdx';\n\n<A />",
      {
        [aPath]: "Outer start.\n\nimport B from './_b.mdx';\n\n<B />",
        [bPath]: "Inner content here.",
      }
    );
    expect(out).toContain("Outer start.");
    expect(out).toContain("Inner content here.");
  });

  it("resolves {props.x} when a partial is invoked with string props", () => {
    const pPath = "/repo/docs/x/_p.mdx";
    const out = renderWith(
      'import P from \'./_p.mdx\';\n\n<P scheme="SEPA Core" />',
      { [pPath]: "Scheme is **{props.scheme}**." }
    );
    expect(out).toContain("**SEPA Core**");
  });

  it("lets a page's import win over a site-wide block of the same name", () => {
    const ePath = "/repo/docs/x/_environments.mdx";
    const out = renderWith(
      "import Environments from './_environments.mdx';\n\n<Environments />",
      { [ePath]: "The partial's own words." }
    );
    expect(out).toContain("The partial's own words.");
    expect(out).not.toContain("Nothing transfers between Sandbox and Live.");
  });

  it("still renders the site-wide block when the page imports nothing by that name", () => {
    const out = renderWith('<Environments>\n<Environment title="Sandbox">Test.</Environment>\n</Environments>', {});
    expect(out).toContain("Nothing transfers between Sandbox and Live.");
  });
});

describe("normalizeAdmonitions", () => {
  it("brackets space-form titles and strips heading-id anchors", () => {
    expect(normalizeAdmonitions(":::note Hello world")).toBe(":::note[Hello world]");
    expect(normalizeAdmonitions("## A heading {#my-id}")).toBe("## A heading");
  });

  it("leaves fenced content and bare/bracketed forms untouched", () => {
    expect(normalizeAdmonitions(":::tip")).toBe(":::tip");
    expect(normalizeAdmonitions(":::note[Kept]")).toBe(":::note[Kept]");
    const fenced = "```\n:::note Inside code\n```";
    expect(normalizeAdmonitions(fenced)).toBe(fenced);
  });
});

describe("frontmatter passthrough", () => {
  it("emits a YAML head with the page's keys", () => {
    const out = render(
      "---\ntitle: Hello\naudience:\n  - dev\n---\n\nBody text."
    );
    expect(out.startsWith("---\n")).toBe(true);
    expect(out).toContain("title: Hello");
    expect(out).toContain("audience:");
    expect(out).toContain("Body text.");
  });
});

describe("HTML lists", () => {
  const cell = (content) => `| Method | Explanation |\n| --- | --- |\n| Email | ${content} |`;

  it("keeps a list written in a Markdown table cell, as an inline HTML list", () => {
    const out = render(cell("<ul><li>a</li><li>b with a [link](/x) and `code`</li></ul>"));
    expect(out).toContain("| <ul><li>a</li><li>b with a [link](/x) and `code`</li></ul> |");
  });

  it("keeps the order of a sentence, a list, and what follows in a cell", () => {
    const out = render(cell("Sentence first.<ul><li>a</li></ul>Then more."));
    expect(out).toContain("| Sentence first.<ul><li>a</li></ul>Then more. |");
  });

  it("keeps a nested list in a cell", () => {
    const out = render(cell("<ul><li>For example:<ul><li>one</li><li>two</li></ul></li><li>three</li></ul>"));
    expect(out).toContain("<ul><li>For example:<ul><li>one</li><li>two</li></ul></li><li>three</li></ul>");
  });

  it("keeps an ordered list in an HTML table cell", () => {
    const out = render(
      [
        "<table>",
        "<tr>",
        "<td>Immediate closure<br />2 emails</td>",
        "<td><ol><li>**Immediately**: one.</li><li>two</li></ol></td>",
        "</tr>",
        "</table>",
      ].join("\n")
    );
    expect(out).toContain("| Immediate closure<br>2 emails | <ol><li>**Immediately**: one.</li><li>two</li></ol> |");
  });

  it("renders a flow list whose items sit on one line each, with code and a prop inside", () => {
    const out = renderWith('import Steps from \'./_steps.mdx\';\n\n<Steps paymentMethod="sepaDirectDebitCore" />', {
      "/repo/docs/x/_steps.mdx": [
        "<span>",
        "<ol>",
        "<li>Confirm you have a [token](/t).</li>",
        "<li>Call the <code>requestX</code> mutation.</li>",
        "<li>Set <code>activate</code> to <code>true</code> for <code>{props.paymentMethod}</code>.</li>",
        "</ol>",
        "<p>Swan then creates it.</p>",
        "</span>",
      ].join("\n"),
    });
    expect(out).toContain(
      [
        "1. Confirm you have a [token](/t).",
        "2. Call the `requestX` mutation.",
        "3. Set `activate` to `true` for `sepaDirectDebitCore`.",
      ].join("\n")
    );
    expect(out.indexOf("3. Set")).toBeLessThan(out.indexOf("Swan then creates it."));
  });

  it("renders a flow list written on one line, and one with indented items", () => {
    expect(render("Before.\n\n<ul><li>a</li><li>b</li></ul>")).toContain("Before.\n\n- a\n- b");
    const out = render("<ul>\n    <li>Not a [**card language**](/c). It defaults to English.</li>\n    <li>Other.</li>\n</ul>");
    expect(out).toContain("- Not a [**card language**](/c). It defaults to English.\n- Other.");
  });

  it("keeps an HTML list that follows the text of a Markdown list item", () => {
    const out = render("- Item one <ul><li>sub a</li><li>sub b</li></ul>\n- Item two");
    expect(out).toContain("  - sub a\n  - sub b");
    expect(out).toContain("- Item two");
  });

  it("does not change a flow list whose items span several lines", () => {
    const out = render(
      [
        "<ul>",
        "  <li>",
        "    First item with a [link](/x).",
        "  </li>",
        "  <li>",
        "",
        "    Second item.",
        "",
        "    - nested a",
        "    - nested b",
        "",
        "  </li>",
        "</ul>",
      ].join("\n")
    );
    expect(out).toBe("- First item with a [link](/x).\n- Second item.\n  - nested a\n  - nested b\n");
  });
});

describe("block content in a table cell", () => {
  it("keeps a centered value in an HTML table cell", () => {
    const out = render(
      [
        "<table>",
        "  <tr>",
        "    <td><center>1</center></td>",
        "    <td>Created</td>",
        "    <td><center>`WaitingForDocument`</center></td>",
        "  </tr>",
        "</table>",
      ].join("\n")
    );
    expect(out).toContain("| 1 | Created | `WaitingForDocument` |");
  });

  it("renders a partial used in a cell on one line: its paragraph, then its list", () => {
    const out = renderWith("import Uses from './_uses.mdx';\n\n| M | Use |\n| --- | --- |\n| `addCards` | <Uses /> |", {
      "/repo/docs/x/_uses.mdx":
        "<p>Add up to 200 cards. You can:</p>\n<ul><li>Add one card.</li><li>Add many cards. ∗</li></ul>",
    });
    expect(out).toContain(
      "| Add up to 200 cards. You can: <ul><li>Add one card.</li><li>Add many cards. ∗</li></ul> |"
    );
  });

  it("renders a definition partial used in a cell as its text, on one line", () => {
    const out = renderWith(
      "import V from '../_shared/definitions/_virtual.mdx';\n\n| Format | Description |\n| --- | --- |\n| Virtual | <V /> |",
      { "/repo/docs/_shared/definitions/_virtual.mdx": "A virtual card exists only online.\nIt has no plastic.\n\nSecond paragraph." }
    );
    expect(out).toContain("| Virtual | A virtual card exists only online. It has no plastic.<br><br>Second paragraph. |");
  });
});

describe("props inside code", () => {
  it("resolves {props.x} inside a <code> element", () => {
    const out = renderWith('import After from \'./_after.mdx\';\n\n<After mutation="viewCardNumbers" />', {
      "/repo/docs/x/_after.mdx": "Set up during the <code>{props.mutation}</code> mutation.",
    });
    expect(out).toContain("Set up during the `viewCardNumbers` mutation.");
    expect(out).not.toContain("props.");
  });
});

describe("mockup components", () => {
  it("emits a TODO marker instead of leaking JSX", () => {
    const out = render("<ConceptsGrid items={[]} />");
    expect(out).toContain("<!-- TODO: render ConceptsGrid -->");
    expect(out).not.toContain("<ConceptsGrid");
  });
});

describe("concept diagrams (flowmap fences in graph mode)", () => {
  const fence = (spec) => "```flowmap\n" + JSON.stringify(spec) + "\n```";

  it("renders a map as one sentence per link, then every concept with its link", () => {
    const out = render(
      fence({
        mode: "graph",
        layout: "map",
        cols: 3,
        nodes: [
          { id: "pay", title: "Payment", to: "/payments/concepts/payments", desc: "A request to move money.", row: 1, col: 1, kind: "main" },
          { id: "txn", title: "Transactions", to: "/payments/concepts/transactions", row: 1, col: 2, kind: "main" },
          { id: "acc", title: "Accounts", desc: "Where the money lands or leaves.", row: 1, col: 3, kind: "outside" },
          { id: "ct", title: "Credit transfers", to: "/payments/concepts/credit-transfers", row: 2, col: 1 },
        ],
        links: [
          { type: "flow", from: "pay", to: "txn", verb: "creates", count: "one or more", say: "A payment creates one or more transactions." },
          { type: "bus", from: ["pay"], to: ["ct"], verb: "is one of the", link: { text: "payment types", to: "/payments/concepts/payments#payments-types" }, say: "A payment is one of the payment types." },
        ],
      })
    );
    expect(out).toContain("- A payment creates one or more transactions.");
    expect(out).toContain("- A payment is one of the payment types. ([payment types](/payments/concepts/payments#payments-types))");
    expect(out).toContain("- [Payment](/payments/concepts/payments): A request to move money.");
    expect(out).toContain("- [Transactions](/payments/concepts/transactions)");
    expect(out).toContain("- Accounts: Where the money lands or leaves.");
    expect(out).not.toMatch(/```flowmap|"mode"/);
  });

  it("renders a hub outline as a nested list: concept, its pages, what hangs off it, then the step to the next", () => {
    const out = render(
      fence({
        mode: "graph",
        layout: "outline",
        nodes: [
          {
            id: "onb", title: "Onboarding", to: "/accounts/concepts/onboarding", desc: "Creates the account holder.",
            next: { verb: "creates", say: "Onboarding creates the account holder and opens their first account." },
            pages: [{ title: "Statuses", to: "/accounts/concepts/onboarding/statuses" }, { title: "Notifications", to: "/accounts/concepts/onboarding/notifications", desc: "Emails Swan sends" }],
            subs: [{ id: "cd", rel: "new companies in France start with", title: "Capital deposits", to: "/accounts/concepts/capital-deposits" }],
          },
          { id: "ah", title: "Account holders", to: "/accounts/concepts/account-holders" },
        ],
      })
    );
    expect(out).toContain(
      "- [Onboarding](/accounts/concepts/onboarding): Creates the account holder. Pages: [Statuses](/accounts/concepts/onboarding/statuses), [Notifications](/accounts/concepts/onboarding/notifications) (Emails Swan sends)."
    );
    expect(out).toContain("  - new companies in France start with [Capital deposits](/accounts/concepts/capital-deposits)");
    expect(out).toContain("- Onboarding creates the account holder and opens their first account.");
    expect(out).toContain("- [Account holders](/accounts/concepts/account-holders)");
    expect(out).not.toMatch(/```flowmap|"mode"/);
  });

  it("renders a status strip as its statuses, then every start and transition", () => {
    const out = render(
      fence({
        mode: "graph",
        layout: "lifecycle",
        nodes: [
          { id: "invalid", title: "Invalid", desc: "Ongoing." },
          { id: "valid", title: "Valid" },
          { id: "finalized", title: "Finalized", desc: "Onboarding complete.", end: true },
        ],
        starts: [{ to: "invalid", when: "created from the form" }],
        edges: [
          { from: "invalid", to: "valid", when: "information is completed", say: "Invalid to Valid: the missing information is submitted." },
          { from: "valid", to: "finalized", when: "the user finalizes" },
        ],
      })
    );
    expect(out).toContain("- `Invalid`: Ongoing.");
    expect(out).toContain("- `Finalized` (final status): Onboarding complete.");
    expect(out).toContain("- Starts as `Invalid`: created from the form.");
    expect(out).toContain("- Invalid to Valid: the missing information is submitted.");
    expect(out).toContain("- Valid to Finalized: the user finalizes.");
  });

  it("leaves the other flowmap modes, and a fence that does not parse, as they are", () => {
    const pathway = fence({ mode: "pathway", items: [{ title: "Process", to: "/x" }] });
    expect(render(pathway)).toContain('"mode":"pathway"');
    expect(render("```flowmap\n{ not json\n```")).toContain("{ not json");
  });
});
