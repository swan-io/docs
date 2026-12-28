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
    expect(out).toContain("[Account Holder](/accounts/concepts/account-holders) (Accounts)");
    expect(out).toContain("[Card](/cards) (Cards)");
    expect(out).not.toMatch(/<DataModel|ia-old-id|<span/);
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

describe("mockup components", () => {
  it("emits a TODO marker instead of leaking JSX", () => {
    const out = render("<ConceptsGrid items={[]} />");
    expect(out).toContain("<!-- TODO: render ConceptsGrid -->");
    expect(out).not.toContain("<ConceptsGrid");
  });
});
