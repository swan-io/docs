# Domain migration manifest

Template extracted from the **Users** domain (PR [#671](https://github.com/swan-io/docs/pull/671), branch `DOC-1834/migration`), the finalized reference slice.
Apply it systematically to each remaining product domain (Cards, Payments, and the Accounts reconciliation).

This manifest covers STRUCTURE and PROCESS only. Prose-level rules live elsewhere and apply on top: the Swan Style Guide and Glossary (terminology, casing, plain English), and the house-style hard rules in the IA playbook. This document intentionally does not restate them.

**How to use this manifest.** Every section is self-contained — read the section for the work at hand and you have the complete, current rule set for it (consolidated 12 August 2026 and again 28 December 2026; amendments are merged in place, dates kept on each rule).
- **Pass 1 (structural IA):** §1 structure and partials, §2 sidebar/nav/redirects, §3 frontmatter, §8 order of operations.
- **Content Pass:** §4 page shapes, §5 floor + Term/glossary, §6 cross-linking + anchors, §9 flowmaps, §10 surgery catalog.
- **Every pass, before handing over:** §7 no-loss gate (topics/ cutovers), §8 build gates + the two audit checklists.
- **Touching plugins, components, or a new sidebar:** §11 AI-reader layer.
- **Appendix** holds state, not doctrine: where the branch stands, what is open, and what is settled and must not be flagged again.
- **`MIGRATION-LOG.md`** (beside this file) holds the dated record of every pass: method, counts, file lists, proof, and the source of each settled fact. Search it by date, ticket id, page, or person before asking a PM or flagging a settled item. A pointer in a handoff or a note to "the manifest Appendix entry of" a date leads there.

**After a pass, record each thing once, in its place** (28 December 2026):
- A rule goes into its section here, with its date.
- A deviation kept on purpose, or a fact a person settled, goes under Appendix > Settled: one line, with who and when.
- An open item goes under Appendix > Open. Delete it when it closes.
- The dated entry (what was applied, method, counts, files, proof) goes at the end of `MIGRATION-LOG.md`. Never paste a pass record into this file.

## Base rules (non-negotiable)

1. **No data or information loss.** Every fact, table row, admonition, footnote, and edge case in the legacy source must have a home in the new tree. Phrasing can improve; meaning and coverage never shrink.
2. **SRP with solid cross-linking.** One concern per page. Each fact has exactly one canonical home; every other page links to it instead of restating it (a one-line hub preview is the only allowed restatement).

Precisions (user rulings):
- **Teaching rule (14 December 2026):** "you can reshape everything to the more concise and optimised shapes I approved, as long as we still teach everything we need to teach (through a link to the dedicated page, for instance)." A Swan fact is never dropped without a home; a restatement can become a link.
- **Nothing leaves unless it lives somewhere more relevant (28 December 2026).** A sentence goes only when the body of the same page (never "In short" alone), or the page it links to, still states its fact, strength word included ("only", "must", "by default").
- **What has gone on purpose:** a second worked example of the same rule (VoP `incoming-requests`, in a trim the user approved, 5 October 2026), a value-prop partial (`_direct-debit-advantages`, user-approved, 6 October 2026), history and praise (the GraphQL "Advantages" list, 21 December 2026, under the teaching rule). Their facts stayed.
- **PM feedback (9 December 2026):** "Do everything requested in PM feedback, provided it makes sense and follows our existing practices."

## 1. Target structure

Every domain gets the same four-level skeleton. Users is the shape to copy:

```
docs/<domain>/
  index.mdx                          # Domain overview (dual-audience entry)
  concepts/
    index.mdx                        # Concepts hub (outline flowmap of the domain model)
    <concept>/index.mdx              # Concept sub-hub (one per major model)
    <concept>/<facet>.mdx            # Leaf concepts (sign-up, deactivation, ...)
    <concept>/statuses.mdx           # One statuses page per status machine
  guides/
    index.mdx                        # Guides hub (lanes flowmap by task group)
    <task-group>/<task>.mdx          # Single-path guides
    <task-group>/<task>/index.mdx    # Dual-path guides: chooser page
    <task-group>/<task>/from-the-dashboard.mdx
    <task-group>/<task>/using-the-api.mdx
    sandbox-<thing>.mdx              # ≤2 sandbox guides: flat files
    sandbox/                         # ≥3 sandbox guides: folder with its own hub
  reference/
    index.mdx                        # Resources hub (lanes flowmap by lookup group)
    <lookup>.mdx or <lookup>/        # Terse lookup tables
  partials/_<name>.mdx               # Domain-local shared fragments
```

- The **folder types the page**: `/concepts/`, `/guides/`, `/reference/` drive the Concept/Guide/Resource chip and icon (the type is named "Resources" since 14 December 2026; folder, routes, the `Ref` key and the `ia-type-ref` class keep their names; the Appendix lists everything that is never renamed, under Settled). No page-type frontmatter key exists.
- **Sandbox simulation pages are Guides, never Resources** (relocated branch-wide; changelog links updated with them).
- **Status machines:** the full state machine (diagram + definitions table) lives on ONE page (shape in §4); concept and guide pages link to it, never duplicate it.
- **Two sections do not take this skeleton** (user rulings, 14 and 21 December 2026): the Concept, Guide, Resource split "is for product pages".
  - **Developer resources (`docs/build`, DOC-1884)** is a path of lessons in six chapters (API basics, Authentication, Call the API, Test in Sandbox, Events, Tools) plus an Integration checklist: "a guided tour of our actual diataxis resources". Lesson shape in §4. Only the overview and Test in Sandbox are hubs.
  - **Get started (`docs/get-started`, DOC-1883)** is "a landing pad for any newcomer, be they Operators or Developers", "both an introduction, and a tour of the entire docs"; a part written for one audience "should clearly show it". It never restates what a product page or a lesson owns, and it stays lossless against live. Its sidebar is one path: Get started overview, How Swan works, Become a partner, Discover the Sandbox, Go live, Run your operations, Glossary, Get help. The glossary is `docs/get-started/glossary.mdx`.

### Partials doctrine
- **Extraction criterion:** verbatim duplication on ≥2 pages, at ANY size — from a one-sentence ISO-8601 note to a 73-line prose+Mermaid+tables block (`_payment-object.mdx`). Near-identical-but-for-a-noun → ONE parameterized props partial (`{props.fullprocess}`, e.g. `identity-methods/_intro-id.mdx`), never two files.
- **FOUR tiers**, scoped as narrowly as possible, all `_`-prefixed files excluded from routing:
  1. Cross-domain: `docs/_shared/partials/` (e.g. `_identifications-table.mdx`).
  2. Cross-section within a domain: `<domain>/partials/` (e.g. `users/partials/_deactivate-reqs.mdx`, imported by all three deactivate pages).
  3. Task-group-local: `<task-group>/partials/` (e.g. `guides/merchants/partials/`; may nest, e.g. `partials/payment-links/`).
  4. Sibling-only: a colocated `_x.mdx` next to its single consumer group (e.g. `users/guides/consent/_s2s-replace-key.mdx`).

  The folder is always named `partials/` — underscore on FILES only (the Get started outliers were renamed on 21 December 2026).
- **Extract the WHOLE block** — admonition wrapper, headings WITH their `{#anchor}`s, `<Term>` wraps — so anchors survive extraction unchanged. A partial's `<Term>` renders on every consumer page: re-run the §5 Term rebalance on each consumer after extraction.
- **Imports sit inline directly above their render point** (even inside an admonition); only `_shared/definitions/` imports group at the top of the file.
- **Placeholder pages** use the shared `docs/get-started/partials/_wip-placeholder.mdx` (+ a `{/* TODO:SME */}` marker), never bespoke wording. **Seeded placeholders** (pages carrying draft steps awaiting verification, e.g. the four Dashboard-operations placeholders) instead use the parameterized `docs/_shared/partials/_seeded-placeholder.mdx` (props: `source`, `checks`; the TODO:SME marker is baked into the partial) — added 21 August 2026, replacing four bespoke admonitions; re-tiered to `_shared` the same day when Users gained its first seeded placeholder.
- A partial imported from OUTSIDE `docs/` is silently dropped by the md-mirror and the glossary (path-traversal guard, no build error) — partials must resolve inside `docs/`. Relocate any partial imported from `docs/topics/` **before** deleting the legacy folder.
- **What a partial cannot do** (recorded 21 August to 14 December 2026). It renders a paragraph: never place one inside a list item (the built CSS gives a paragraph in a list item a 1rem top margin), and it cannot compose into the items of a numbered list or across the rows of a Markdown table. Write the wording by hand there. The md-mirror resolves only a bare `{props.x}`: no `??` default, and no prop that switches a link, so pass every prop explicitly.

## 2. Sidebar, nav, and redirects (`sidebars.ia.js`, `redirects.js`)

The nav tree is defined only in `sidebars.ia.js`; the file tree alone does nothing. Copy the Users block shape:

```js
<domain>Sidebar: [
  doc("<domain>/index", "<Domain> overview"),
  top("Concepts", [
    cat("<Concept>", [
      doc("<domain>/concepts/<concept>/<facet>", "<Facet label>"),
      ...
    ], { link: "<domain>/concepts/<concept>/index" }),
    ...
  ], "<domain>/concepts/index", "ia-type-concept"),
  top("Guides", [
    cat("<Task group>", [
      cat("<Dual-path task>", [
        doc(".../from-the-dashboard", "From the Dashboard"),
        doc(".../using-the-api", "Using the API"),
      ], { link: ".../index" }),
      doc("<single-path guide>", "<Label>"),
    ]),
    doc("<domain>/guides/sandbox-<thing>", "Sandbox: <thing>"),
  ], "<domain>/guides/index", "ia-type-guide"),
  top("Resources", [
    ...
  ], "<domain>/reference/index", "ia-type-ref"),
],
```

- Nav labels come from the sidebar node label, not `sidebar_label` or `title`.
- Statuses leaves are labeled plain "Statuses" (the category gives context).
- Dual-path guides always order "From the Dashboard" before "Using the API" and link the chooser index as the category link.
- **Order inside a concept category** (24 September 2026, user: "looks off"): flat cross-cutting leaves first, nested sub-categories next, **Statuses always last**; the hub's pathway flowmap mirrors the sidebar order. Guides sit in lifecycle order, and a Resources list follows the lanes of its hub. Applied to every Payments concept category. §4's older line for pathways ("never alphabetical or sidebar order", funding precedent) agrees with it wherever the sidebar itself follows the reader's journey; where the two differ, as in the funding category, it is an open item (Appendix).
- **A sidebar category implies containment** (user, 22 September 2026): payments are made of transactions, so Payments and Transactions are sibling categories, Payments first, never one inside the other.
- `cat(..., { audienceFromIndex: true })` stamps a chapter with the single audience of its index page, and `ia-chapter` shows that chip at rest (Get started, 21 December 2026).
- **The leading `doc(...)` overview item is load-bearing for three systems** (12 August 2026): `ia-nav` derives the navbar dropdown from it (no leading doc → no dropdown), `ia-sidebar-index-targets` uses it as the last-resort click target, and the `custom-sectionDropdown` `to:` in `docusaurus.config.js` must equal its route.
- **Category-index wiring — ONE canonical pattern (settled 13 August 2026):** a category (or `top()` section) whose index page exists always sets `link:` to that index and NEVER lists it as a child. No "Overview" child rows. Verified: a linked index participates in prev/next pagination natively, `ia-nav` derives the dropdown target from `link.id` (hub path), and llms-txt contributes `link.id` hubs — nothing depends on the child row. Listing the index BOTH ways puts it twice in the pagination sequence ("next page" loops to itself); the former link-less-plus-"Overview"-child pattern is retired (all six instances converted 13 August 2026: Protections, Onboarding, Capital deposits, Memberships, Become a partner, GraphQL). The sidebar-LEADING overview doc (rule above) is a different construct — it stays, labeled "<Section> overview", never bare "Overview".
- **Categories without any index doc are auto-wired** by `ia-sidebar-index-targets.js`: click (and direct URL, via generated redirects) resolves to the nearest ancestor index. All children of an index-less category must share ONE directory, or the generated redirect degrades (fires from the shallower common path, or not at all — the direct URL then 404s). To give such a category a real landing page, create an index and `link:` it per the rule above.
- **Sidebar audience badges are fully derived — never hand-author them** (14 August 2026): `ia-sidebar-audience.js` (wired into the `sidebars.ia.js` export) reads each doc's `audience` frontmatter and stamps `ia-aud-dev`/`ia-aud-ops` classNames; `ia-shell.css` renders them as an icon-only pill (dev = code brackets, ops = control sliders) at the row's end, **shown only on row hover/focus** (always-on pills wallpaper the tree), with a tooltip below the row ("For developers" / "For Dashboard operators"); `DocSidebarItem/{Link,Category}` add the matching `aria-label`. Placement rule: every single-audience page carries its stamp (children inside a uniform section included — hover any row and it answers), and a category is stamped too when every doc under it shares one audience; dual-audience and audience-less pages are never badged and make ancestors non-uniform; counterpart halves (From the Dashboard / Using the API) badge like any other single-audience page. Two deliberate exclusions: a category's own `link:` index (hubs are deliberately dual entry points; the badge speaks for the section's contents), and `ia-type-*` top sections (their `::before` already draws the type icon). The same role icons replace the dot on every `.ia-audience-tag` (rail, path-picker, counterpart cards) via mask + currentColor, so the sidebar's bare icon is taught by the labeled badges on every page. Consequence for authors: narrowing or widening a page's `audience` frontmatter moves sidebar badges automatically — check the affected section after edits (dry-run: `node -e "require('./sidebars.ia.js')"` then inspect classNames).
- **Sidebar tooltips must be hosted on row containers, never on label anchors** (14 August 2026): `.menu__link`/theme-classic's `.categoryLink` have `overflow: hidden` (label ellipsis), which clips any anchor-hosted `[data-ia-tip]` bubble entirely, and Infima transforms `.menu__list-item--collapsed .menu__link--sublist::after` (a bubble hosted there rotates into the row as a dark smear on hover). Sidebar tooltips (audience + the typed-section Concept/Guide/Resource descriptions) are therefore pure-CSS `::after` bubbles with static `content`, hosted on `.menu__list-item-collapsible` (categories) or the leaf `<li>` — see the "Sidebar row tooltips" block in `ia-shell.css`. The typed-section `data-ia-tip` never painted for this reason; it was removed from `DocSidebarItem/Category`. Tooltip sentences live in TWO places that must stay in sync: `ia-shell.css` (visual) and `DocSidebarItem/{Link,Category}` (aria-label). `[data-ia-tip]` remains correct for non-sidebar hosts (terms, breadcrumb; the navbar flyout left on 21 December 2026).

### Top nav (settled 21 and 22 December 2026, user's round 2 and round 3 picks)
- **Derived from `sidebars.ia.js`, nothing hand-kept.** `plugins/ia-nav` builds one row per topic, with its pages per type. The only hand-kept strings are `TOPIC_ALIAS` (six sidebar labels read under their concept's name, so two groups share one row) and `LONE_RESOURCES_LABEL` ("Other resources": the resource pages that belong to no topic share one last row when a product has two or more). The nav rebuild changed nothing in `sidebars.ia.js`: to change a nav row, change the sidebar.
- **Shape:** each topic is named once (the need: nobody reads "Onboarding" three times, and the three types stay). A product panel opens as a plain list (the product and its Overview link, one row per topic, the three type overviews as a footer) and grows a sub-panel for the topic pointed at or focused: one block per type, under its caption ("How it works", "Step by step", "Look it up"), listing the topic's pages. The current type and group are marked. Get started is a plain link on desktop, Developer resources stays on the right, and the phone menu is a short list, then one section.
- **Behaviour kept:** hover with a 90 ms open delay and a 220 ms close grace; focus opens; the arrows and Tab walk the list and the sub-panel; Escape or the left arrow in the sub-panel returns to the topic, and Escape on a topic closes the panel and returns focus; a row the pointer crosses on its way to the sub-panel waits 240 ms; one surface glides from panel to panel; reduced motion turns the motion off.
- **Traps:** a hover handler on a Docusaurus `Link` uses `onPointerEnter` and `onPointerLeave` (`Link` keeps `onMouseEnter` for preloading). A closed panel stays `display: none`, or its width makes the page scroll sideways. No `allow-discrete` transition and no `@starting-style`: the production CSS minifier drops the block. The phone pane becomes visible with `visibility 0s`, or `focus()` fails on its first frame. The sub-panel's links carry `tabIndex={-1}` and the panel moves the focus itself. Only the open topic's sub-panel is in the page HTML. The panel gives the width it can reach in `data-tn-full`, and `fit()` places it for that width from the start, or the list shifts under the pointer near the right edge of the window. The sub-panel's wipe is a CSS animation on the switch from `display: none`, so it runs once per opening.
- **Files:** `plugins/ia-nav/index.js`, `src/components/topnav/index.js`, `src/components/SectionDropdown.js`, `src/components/DevelopersDropdown.js`, `src/css/ia-topnav.css`, `src/theme/NavbarItem/ComponentTypes.js` (`custom-navSurface`), `docusaurus.config.js`.

### Redirects (all rules)
- Keep slugs stable. A **reframed** page keeps its slug — rename title/H1/labels only; a slug change would chain the legacy `topics/` redirect (precedent: `resend-invitation` reframed "Send or resend...").
- A moved live PAGE needs a hand-added entry in `redirects.js`; no chained redirects (retarget the old entry instead).
- **Never hand-write a redirect for a category URL** — `categoryRedirects()` generates them from `sidebars.ia.js` for categories with no index doc.
- A **split** page redirects to the PRIMARY successor. A redirect carries the URL fragment, so old deep links to the secondary's anchors land at the primary's top — retarget every internal deep link precisely before relying on the redirect.
- A **merged** stub redirects to the hub that absorbed it.
- An **ops-guide promotion** (`<task>.mdx` → `<task>/index.mdx` chooser, §10) needs NO redirect: the legacy URL resolves to the chooser.
- **Fragments, precisely (21 December 2026):** the redirect plugin forwards the old URL's `#fragment` only when the target has no `#` of its own. A target that carries a fragment drops every old deep link: `guide-get-token-user` lost its `#get-token-user` target so that its 16 old anchors land on their sections. The 53 targets that carried a fragment on 21 December 2026 stay as they are (user's pick 3a).
- **A URL that was never live needs no redirect** when its page moves or goes; retarget every live `from:` straight at the new home. No `/get-started/*` address was ever live, so `/docs-check` reports those pages as `deleted-page`: expected.
- **A flat page that becomes a folder index** (`sepa.mdx` to `sepa/index.mdx`) keeps its URL: no redirect.
- Old heading ids are kept alive by markers and `old-anchors.json`, not by redirects: §6.

## 3. Frontmatter contract

Only these keys, ever: `title`, `audience` (dev/ops, scalar or list), `related` (list of resolving routes), `counterpart` (single route, optional `counterpart_label`), `rail: false`. Never `sidebar_label`, `sidebar_position`, or a page-type key. (`description` stays banned: Racene, 8 December 2026. The lede is each page's `description` and `og:description`, which is why the lede slot always stays, §4.) `audience` also drives the derived sidebar badges — see §2.

`counterpart_label`: default to OMITTING it. Without a label, the rail's "Also available" card shows the target's title plus an automatic context line (the target's parent page title), which is exactly right for dual-path siblings. Setting a label replaces the title AND suppresses the context line (`src/components/rail/Counterpart.jsx`), so a label must be a self-contained phrase naming action and medium ("Deactivate with the API", never "Using the API"). Use it only when the counterpart is not a sibling or the target title can't stand as a card title. Never exercised in Users; first use pilots it.

In a task family (§4), each API leaf that has a Dashboard equivalent points its `counterpart` at the shared from-the-dashboard leaf (several to one, on purpose); that Dashboard leaf and the API-only leaves carry none (21 August 2026). A companion article mirrored from live carries none (16 November 2026).

`related` rendering (12 August 2026): the rail re-buckets routes by type in a fixed order (Concept, Guide, Ref, then areas) and each link renders the TARGET page's `title` — authored order survives only within a bucket, and to change how a related link reads, retitle the target.

| Page shape | `audience` | `counterpart` | `related` (typical) |
|---|---|---|---|
| Domain overview | `[dev, ops]` | – | main concept + sibling domains |
| Section hub (concepts/guides/reference index) | `[dev, ops]` | – | the two sibling section hubs |
| Concept sub-hub | `[dev, ops]` | – | its facets + owning resource/guide pages |
| Leaf concept, statuses | `[dev, ops]` (narrow if truly one-audience) | – | parent concept + related guides |
| Dual-path chooser | `[dev, ops]` | – | the backing concept pages |
| `using-the-api` | `dev` | `.../from-the-dashboard` | chooser + counterpart + concepts |
| `from-the-dashboard` | `ops` | `.../using-the-api` | chooser + counterpart + concepts |
| Resource table | `[dev, ops]` or `dev` | – | concepts that use the table |

Any page with rail metadata needs at least one real h2/h3 (production build throws otherwise; see §8 gates).

## 4. Page shapes (copy from Users)

### Domain overview (`<domain>/index.mdx`) — model: `docs/users/index.mdx`
1. Frontmatter title = domain name; no H1 in body (or H1 == title).
2. `<p className="ia-lede">` one-sentence identity of the domain, with `<Term>` on first jargon.
3. `## Concepts` + one `graph`/`map` flowmap of the domain's concepts, introduced by one line of prose (user's pick, 28 December 2026: "a diagram must teach the relationships"; it replaces the `spokes` fence and the `chain` + `spokes` pair of 12 August 2026). The backbone runs across: the concepts that create, own, or end the root, each link with its verb and, where it matters, its count. Every other concept sits under the card it belongs to, with the relation written on it (§9). Every concept sub-hub appears exactly once on the map.
   Between the lede and `## Concepts` sits the shortcuts band (28 December 2026, user's pick): `<Shortcuts>` with `## Statuses and lookups {#lookups}`, one `<Shortcut icon="status">` row per status page of the product, then one `icon="table"` row "Lookup tables" to the Resources hub (§4, "Rendering behaviors"). Why: 18 of the 19 status pages are labelled "Statuses" in the sidebar, nested in their concept, and no overview linked them.
4. `## Find your path` + a `tracks` flowmap: one track per audience (`Developers`/`dev`, `Operations`/`ops`; label settled 8 December 2026), each item typed `Concept`/`Guide`/`Ref` with a one-line desc.

   Tracks are CURATED (settled and enforced 6 August 2026): aim for 5–7 items per track, hard ceiling 7; order as a first-session journey (ALL concepts, then guides, then AT MOST one resource, last — no interleaving; a track with no first-session lookup table has no Ref item, like the Users operators track); select by "needed in the first session" and "highest-traffic tasks"; every item must also be reachable through the section hubs (tracks are a shortcut, never coverage). All four existing domain overviews comply.

### Concepts hub (`concepts/index.mdx`) — model: `docs/users/concepts/index.mdx`
H1 "<Domain> concepts" → ia-lede → one section per model cluster, each with its own heading and a flowmap that fits the content. A hub that draws the whole model (Accounts, Cards, Users) uses the `graph`/`outline` layout (user's pick, 28 December 2026): one node per backbone concept with the verb to the next one, the concepts it holds as `subs` with their relation, and every page of a concept as a text link in `pages`, with the page's one-line description where the hub had one. Payments, where each method has its own model, uses one `map` per section. Never leave a flowmap headingless.

### Guides hub and Resources hub — models: `docs/users/guides/index.mdx`, `docs/users/reference/index.mdx`
H1 → ia-lede → `## In this section` → a `lanes` flowmap, one lane per task/lookup group. These are honest nav cards; don't dress them as a flow. Coverage is CURATED, not mechanical: list what a reader would look up directly; leaves under a sub-hub may be represented by the sub-hub entry (the Users resources hub lists Identity methods + Recommendations, not Expert/PVID/QES individually). Curation still needs a completeness check: every sidebar leaf must be reachable from a hub entry either directly or through its listed sub-hub.

Section-hub `title` is the bare section name (`Concepts`, `Guides`, `Resources`); the H1 is domain-qualified (`# Users concepts`). They intentionally differ.

**Nested guide sub-hub** (e.g. `guides/onboarding/`, blessed 12 August 2026; template settled 13 August 2026): verb-first lede → `## In this section` nav flowmap (`grid`/`lanes`/`pathway` per §9) → genuinely shared operational content after (cross-cutting notices, link mechanics). Nothing else sits between the lede and the nav. Shape precedents: onboarding, account-holders (lede → nav directly); capital-deposits, memberships (one orienting line after the nav). A concept-pointer paragraph BETWEEN lede and nav is the retrofit target: trimmed on Account operations, Memberships, and Billing (13 August 2026; the pointer survives in the `related` rail). ~~Four Accounts hubs still carry it — closure, ibans, documents, funding — retrofit during DOC-1879~~ (RESOLVED: the 25 August 2026 residual sweep verified all four already trimmed; correcting the earlier "one outlier" claim: a full sweep found six, not one). Billing's trim also registered the `billing` glossary id (partial `_billing.mdx`, prose lifted verbatim from the concept page) and wrapped the hub lede's first mention, because the trimmed pointer was that page's Term-floor escape hatch — check the same interaction on the remaining four. The leaf-coverage gate applies to the sub-hub's own leaves, including dual-path trios (each trio's chooser must appear in a lane).

### Concept sub-hub (`concepts/<concept>/index.mdx`) — models: `docs/users/concepts/{user,consent,identifications}/index.mdx`
H1 == title → ia-lede → the concept's own model in prose (this page OWNS the shared facts; facet h2s preview in 1–3 sentences and link to the leaf page) → a CLOSING `## In this section` pathway flowmap listing the leaves. All three Users sub-hubs end with this pathway. Hub with only one leaf: no pathway (30 July 2026 decision).

A hub that sheds a section to a leaf keeps the h2 and its anchor as a one-paragraph preview that links the leaf (§6). Every Payments hub keeps its "Refer to ..." line under each child H2 (8 October 2026).

### Statuses page — model: `docs/users/concepts/user/statuses.mdx`
One Mermaid `flowchart` + one definitions table per status machine; diagram nodes and table rows must agree. Backticked statuses are real GraphQL enum values (verify per §10 schema checks, never against diagrams/prose). Node styling: start grey `#D4D3D5`, final-status subgraph amber `#fffdf4`, canceled red. A machine drawn as a flowmap strip instead (`graph`/`lifecycle`, §9; `account/statuses` and `onboarding/statuses`) draws every transition its table states, each with its trigger (user's pick, 28 December 2026): a status the object can start in gets a `starts` marker, and the final status carries `end: true`. Access/side-effect caveats go in an admonition after the table. **Deprecated enum values** get one prose line under the table ("The `ConsentStatus` enum also includes `CredentialRefused`, which is deprecated…") — never a table row, never a diagram node.

Page shape (settled 7 August 2026; Accounts complies): H1 → one-line lede → a single `## Statuses {#anchor}` section holding the diagram and table. EXCEPTION (codified 13 August 2026): an auxiliary table or reason-code list tightly coupled to ONE status may be a second h2 on the same page (precedents: `account-holders/verification-statuses.mdx` requirements table, `identifications/statuses.mdx` invalid reason codes). Pages tracking several machines use one named h2 per machine, and any page-level overview flowmap gets its own h2 — never left headingless under the H1. No API sequence diagrams on statuses pages: a flow diagram lives on the page that owns the flow (the concept sub-hub or the flow's leaf concept, e.g. `accounts/concepts/onboarding/index.mdx`, `accounts/concepts/memberships/inviting.mdx`), with a one-line cross-link from the statuses page. Cards' legacy "Status flow"/"Status definitions" split predates this rule and is retrofitted during the Cards pass (DOC-1880).

One statuses page collects the machines of a concept category, one h2 each, and a leaf that owns one of those objects points to it (precedents, 21 August and 22 September 2026: funding, memberships `#admin-change`, transactions with statements).

### In-page section ordering (codified 12 August 2026)
Within a page body, order sections by reader priority, not by the source's historical accretion:
1. **Orientation before detail:** every page opens with at least one orienting sentence under the H1 before the first h2 (precedents: `closure/processes.mdx`, `funding/settlement.mdx`).
2. **Current before historical:** the lookup content readers come for (tables, status machines, code lists) precedes timelines, migration notes, and change history. Deprecated material CLOSES the page, with any timeline/history section directly above the deprecated section it narrates (precedent: `closure/reason-codes.mdx`).
3. **Journey order for nav lists:** `pathway` items follow the reader's task sequence, never alphabetical or sidebar order (precedent: funding hub).
4. **Group lookups by kind:** related code/reference sections sit adjacent, not separated by unrelated content (precedent: `reference/capital-deposits` cancelation + document refusal codes).
Anchors move with their sections (§6); demoting a section is not deleting it.

### Ledes (rule of 28 December 2026)
A lede never walks the nav cards or the headings under it, and never says what the next paragraph says. It carries one thing the title cannot: a definition, a scope, an order, a prerequisite, or the medium (Dashboard or API). Test: delete the lede; if a reader landing from search loses nothing, rewrite it. The slot itself always stays (user's pick 1a: it is the page's `description`, §3).
- **Three moves:** promote the paragraph under the lede; trim the list and keep the fact clause; or replace the list with a prerequisite or an order taken from the backing concept.
- **Left on purpose:** chooser ledes (the page's only sentence, naming both paths), statuses ledes (one line by shape), short verb-first sub-hub ledes with no truer fact to give, and resource leaves whose lede names their tables.

### Dual-path guide (Dashboard + API)
Three pages, always:
- **Chooser index** — model: `docs/users/guides/user-operations/deactivate/index.mdx`: ia-lede → `## Choose how to deactivate` with `ia-path-picker`/`ia-path-option` cards (audience tag + name + desc) → `## Before you start` with shared prerequisites imported from a partial → link to the backing concept. Card copy names the concrete artifact and the reason to choose it: dev desc names the mutation, ops desc names the medium plus the use case ("Manual `.csv` export from the Dashboard. For ad-hoc reporting and audits.").
- **`using-the-api`** — model: `.../deactivate/using-the-api.mdx`: prerequisites in a `:::tip Prerequisites` admonition (importing the same partial) → `## Guide` numbered steps → `## Mutation` with the `explorer-badge` link directly above the `graphql` fence (`showLineNumbers`, highlight the lines the steps reference).
- **`from-the-dashboard`** — mirror shape with Dashboard steps and screenshots.

Shared prerequisites live in ONE partial imported by all three pages; never restated — and never outsourced: a guide leaf that links to ANOTHER page for its prerequisites is a defect; import the partial locally under `## Before you start` and point downstream references at the same-page anchor.

Extensions and limits of the pattern:
- **`ia-path-picker` belongs to guide choosers only**, never to a concept page (23 September 2026).
- **"From Support Center"** (`from-support-center.mdx`) is the ops leaf when the operator path runs through Swan Support and no Dashboard path exists. No from-the-dashboard leaf or placeholder there (precedent: `guides/memberships/change-admin/`, 21 August 2026).
- **Task family:** tasks that share one Dashboard surface get ONE from-the-dashboard leaf plus N single-endpoint API leaves under a neutral chooser. The API leaves point their `counterpart` at the one ops leaf, which carries none (§3); an API-only action gets its own leaf, and the family need not mirror Dashboard and API one to one (precedents, 21 August 2026: `users/guides/user-operations/get-info/`, `accounts/guides/onboarding/manage-onboardings/`, `accounts/guides/funding/get-info/`).
- **Stays flat:** a Dashboard > Developers step inside a dev guide is dev work, not an ops path; a Support-only task with no dev alternative stays one flat ops guide.
- A read-only or export chooser may have no `## Before you start` (accepted by Racene, 8 December 2026). The chooser's closing pointer "Review the X concept for the full model" stays (user's pick 2a, 28 December 2026).

### Single-path API guide (get-list, get-info, ...)
Lede → prerequisites → numbered steps → query/mutation fence with explorer badge. State Sandbox vs Live in every example.
- **Sandbox versus Live** is the shared partial `docs/_shared/partials/_environments.mdx`, rendered under the first call of an API guide (after the first GraphQL fence), with an optional `note` prop for a page-level exception. It is on the 47 Payments and 16 Cards API guides; Sandbox guides carry none; Users and Accounts are still to sweep (Appendix).
- **Token prerequisite, one line (14 December 2026):** "You need a [project access token](/build/authentication/project-access-tokens#tokens-project) to call {what}.", through `docs/_shared/partials/_project-token-prereq.mdx` (prop `what`). A user access token links `/build/authentication/user-access-tokens#tokens-user`. The token name is the link text, never bold. A line that carries a page fact (whose token, a permission, "also", "only") keeps its wording and gains the link. Inside a list item the line is written by hand (§1). Left alone: Mermaid labels, step narration, `docs/preview`.
- **Steps stay self-contained** (6 October 2026): a line that repeats from step to step, between the two paths of one guide, or between sibling guides (the one-line steps of the sdd and idd guides, the Event Simulator steps of the Sandbox guides) is never deduplicated. A check the reader makes before starting is a prerequisite, not a step; an outcome sentence sits after the numbered list, not in it. Exception (28 December 2026): the outcome item stays in the list when a screenshot's numbered callouts point at the list items, so the numbers still match the image; open the image before moving one. The step outcome sub-bullets of `payment-control#flow` stay (left on purpose, 21 December 2026).
- An "Add rejections" step links `/build/errors-rejections#using-rejections`. A "Next steps" section or an arrow tail goes when the `related` rail carries the same links.

### Lesson (`docs/build`, settled 14 December 2026)
Five fixed blocks: In short (`<InShort>`), `## How it works`, `## Try it`, `## Recommendations` (`<DoAvoid>`, verb-first lines), `## In the product docs` (`<TourStops>`: three stops at most, each a real product page, typed by its folder). Payment control uses In short, How it works, Set it up, The request and your response, Recommendations, In the product docs; Webhooks keeps `## Event handling` as a sixth block. Components live in `src/components/Lesson/index.jsx`; an unresolved stop route fails the production build.
- "In short" and "Recommendations" only regroup what the page already says, in the source sentence's own words and strength ("by default", "only", "can't"). A new recommendation needs a source.
- **Said once, linked from everywhere else:** Sandbox versus Live (`/build/endpoints-and-limits#environments`); the shared definitions of idempotency, rejections, payment control, and Sandbox users; the Event Simulator's worked example (`payments/guides/sandbox/sepa#simulate-sct-in`); the token prerequisite line.

### Resource table page
Terse. Field tables: `<Req/><Opt/><Cnd/>` on every row + one `<FieldRequirementsLegend/>` near first use. Feature/support tables: `<Supported/><Unsupported/>` + `<SupportStatusLegend/>`; `<Yes/><No/>` for binary cells. Tabs for per-variant content (country, process, Sandbox vs Live).

Eligibility and other binary markers are ALWAYS a table column with `<Yes/>`/`<No/>` cells and a column header naming the property; never a bespoke inline symbol on list items (settled 6 August 2026: the former ⮂ marker in `users/reference/sensitive-operations.mdx` was converted to a "Server-to-server" column). The same applies to requirement badges: the `<Req/><Opt/><Cnd/>` column is headed "Requirement", never left with an empty header (settled 6 August 2026; empty-header tables in Payments predate the rule and are retrofitted during that domain's pass).

Cells speak to the partner or the merchant, never in the cardholder's or end user's voice (6 and 8 October 2026). Lookup tables that sat on several concept pages live on ONE resource page with method-scoped anchors (`payments/reference/merchant-rejection-reasons`: `#online-cards`, `#in-person-cards`, `#sdd`, `#idd`, `#checks`); each concept keeps its heading, its anchor, the model prose, and one pointer sentence.

### External embeds and iframes
Do not carry external iframes (Figma and similar) into migrated pages; replace with a Mermaid diagram or an image. Any RETAINED iframe requires an explicit `sandbox` allowlist — all nine live Figma embeds were sandboxed on 12 August 2026. The Figma replacement runs after v3 ships (Racene, 8 December 2026).

### Rendering behaviors (12 August 2026)
- `FlowMap`, `Term`, `Tabs`, `TableTip`, and all badge components are global via `MDXComponents.js` — no imports.
- `<TableTip>...</TableTip>` (added 21 August 2026) is the in-table tip: a mini callout on the same infima success tokens as `:::tip`, for advice inside table cells where a block admonition can't render. Replaces the former `💡` emoji convention — don't reintroduce emoji tips. md-mirror renders it as `**Tip:** ...` (inline behind `<br><br>` inside cells).
- Mermaid diagrams get a built-in full-screen affordance (large sequence diagrams need no splitting or image export); output is DOMPurify-sanitized to the SVG profile (+`foreignObject`, which is what allows `<br/>` in node labels).
- Headingless tab panels become linkable with `<TabItem id="...">` — anchors into inactive tabs work.
- The site is light-mode only (toggle removed): one set of screenshots and diagram colors.
- A Mermaid `%%{init}` directive works only at the top of a diagram; at the bottom it is ignored (5 October 2026).
- `<NA />` joins the badge set (DOC-1994, 16 November 2026). `<DataModel />` (`src/components/DataModel/`, boxes from `nodes.json`, each a link to its page) and a pathway item's `next: [{ title, to }]` (a "Read next" row) exist since 21 December 2026.
- A pathway item's `pages: [{ title, to }]` (the pages a row stands for, as links, §9) and the shortcuts band exist since 28 December 2026: `<Shortcuts>`, whose first child is a real heading (`## Tools and lookups {#shortcuts}`) followed by `<Shortcut to title icon>label fragment</Shortcut>` rows (`src/components/Lesson/index.jsx`; icon keys in `SHORTCUT_ICONS`). The band sits between the title and the lede, full width, in the tinted box of "In short" (user's round 2 pick, 28 December 2026: "a band over the lede, since the lede introduces the steps from the other box"): three columns (two when the band holds two or four rows, so no row sits alone on a line), two below 40rem of page column, one below 26rem. An unresolved `to` fails the production build. **Where the band is used (user's round 3 picks, 28 December 2026):** on `/build`, over the lede; on the four product overviews, under the lede, as `## Statuses and lookups {#lookups}` (every status page of the product, then one "Lookup tables" row to its Resources hub); on `/get-started`, after the learning path, as `## Look it up {#resources}` (Glossary, Get help). On those five pages the lede stays first, so the description needs no help. A band row is a list to keep: a new status page gets its row on its product overview. **A page that opens on something else than its lede still takes the lede as its description:** the `parseFrontMatter` hook in `docusaurus.config.js` sets it, because Docusaurus takes the first line of text (there, the heading of the band). Never add a `description` key to the frontmatter for this (§3).
- The rail strips a heading's `{#id}` from the page title it shows (`src/theme/DocItem/TOC/Desktop/index.js`, 21 December 2026).

## 5. Finished-page floor + Term and glossary mechanics

### Floor (per type)
- **Every page:** `audience`, (almost always) `related`, ≥1 `<Term>` at the first UNLINKED jargon mention (register new ids in the glossary FIRST; if the first mention is already a cross-link, keep the link, no Term). If a page's jargon has no glossary entry, either register the id or make the first mention a cross-link to its owning concept page (`accounts/concepts/closure/communications.mdx` is the precedent, 7 August 2026). Thin operational leaves (export, get-list, Dashboard variants) with no unwrapped jargon legitimately carry zero Terms.
- **Domain overview:** concepts map flowmap + audience tracks flowmap.
- **Concepts hub:** relationship flowmap of the domain model.
- **Guide showing a mutation/query:** explorer-badge link above the fence (no API call → no link). The badge's base64 must encode the REAL query shown — the md-mirror decodes it into an example (§11).
- **Superset badges are kept, never re-encoded** (21 August and 10 December 2026): a badge that encodes the fence plus fragments the fence leaves out (rejections, status-info types) stays, on a page that says "rejections (not shown)". The checker has no superset exemption, so such a badge shows as an `explorer-badge` warn: expected. Re-encode only a badge that is stale: standard Base64 of the fence plus a final newline, percent-encoded, then decode-check it against the fence.
- The API Explorer can't run array inputs: a sample holds one object where the schema takes a list (`relatedIndividuals`, DOC-1795).
- **Resource field table:** badge on every row + one legend.
- **Guides/resources hubs:** lanes flowmap from which every sidebar leaf is reachable (directly or via its listed sub-hub).

### Glossary registration contract (12 August 2026)
- The glossary heading MUST carry an explicit `{#anchor}` — that anchor IS the `<Term id>`. The section's first `<Component />` must be the imported definition partial (else the heading is skipped as a section grouper). The partial's FIRST SENTENCE becomes the tooltip — write it to stand alone. Singular aliases (`iban`→`ibans`, `card`→`cards`, …) are hand-registered in `plugins/ia-glossary-terms/index.js`.
- `docs/_shared/definitions/` is its own tier: one file per term, definition prose only, dual-consumed by the glossary page AND the owning concept page (as opening definition, table cell, or blockquote) so the two can't drift.

### Term hygiene
- An unknown or typo'd `<Term id>` renders as PLAIN TEXT — no link, no tooltip, no build error. Every Term pass ends with a grep audit of `<Term id="...">` values against glossary anchors, not just a green build (§8 checklist).
- **Rebalance on every content move or partial extraction:** the move can strip the source page's only wrap of a term or duplicate the target's. Wrap the new first mention on the source; unwrap the now-duplicate mention on the target. A `<Term>` inside a partial renders on every consumer page and counts as that page's wrap.

## 6. Cross-linking and anchors (SRP + DRY)

### Links
- One canonical home per fact: concepts → resources for tables; guides → concepts for the why; restrictions live on the owning concept.
- Chooser pages and counterpart pages link both ways (`counterpart` frontmatter drives the rail).
- Link text: **navigational** links name the target page; never "above/below/previously". **Tail pointers** are different (12 August 2026): never append a "Review X" sentence after a sentence that already states the fact — make the fact itself the link text.
- Sub-hub previews its leaves in one line each, then links; leaves link back to the parent and sideways to guides/resources via `related`.
- Sibling section hubs cross-reference each other in `related` (concepts ↔ guides ↔ resources).
- `related` precision: point at the NARROWEST owning leaf, not the concept hub; resource leaves also list their parent hub.
- The cross-linking pass is body-wide: link first mentions inside admonitions, numbered steps, and partials too, across domains where the owner lives elsewhere.
- Internal links are root-relative routes: no `./page.mdx` path, no trailing slash, no `https://docs.swan.io` prefix, in the changelog too (53 relative links, 11 trailing slashes, and 8 absolute links converted on 29 December 2026).
- A link added to existing prose adds no word: the link sits on the words that name the task, the status, the ID, or the term. When the sentence says "with the API" or "from the Dashboard", the link opens that leaf, not the chooser. A step that asks for an ID links the guide that returns it (29 December 2026).
- A tail pointer stays when it tells the reader what the target holds and no words of the fact sentence can carry that (29 December 2026; the kept lines are under Settled).

### Anchors (all rules, 12 August 2026)
- **Author a short explicit `{#anchor}` on every h2/h3** — a short slug, not the heading's auto-slug (`## Card formats {#formats}`). This is what makes anchor stability mechanically safe: rewording a heading can't move a link. If a section is genuinely rewritten into something else, rename the anchor to match. EXEMPTION (settled 13 August 2026): `## In this section` headings carry no explicit anchor — the heading text is fixed by convention, so its auto-slug cannot drift; no such heading anywhere in the repo has one.
- **Never delete an existing anchor**, even a no-op h1 anchor — readers share them (user rule).
- Anchors are stable across moves: a section that moves pages (or into a partial) keeps its `{#anchor}` at the destination.
- **On every move/rename, re-check inbound `#anchor` links** — they only WARN in the build. Batch retargets: replace the LONGEST anchor first, and beware `\b` in regex (it matches before a hyphen: `#verification-process\b` also hits `#verification-process-diagram`); grep the sweep's own output for self-inflicted mangling; `changelog/` lives outside `docs/` — grep both. Grep BOTH slash variants (`page#anchor` AND `page/#anchor`) — the capital-deposits dissolution's plain grep missed three `capital-deposits/#france` links that only the build's anchor warnings caught (13 August 2026).
- After a retarget, re-read the LINK TEXT: text promising content the new target lacks ("limited accounts *and verification*") gets renamed to name the target.
- **Slugs in use:** `{#choose}`, `{#steps}`, `{#guide}`, `{#mutation}`, `{#payload}`. Sections merged from several pages take method-scoped anchors when theirs collide (`#sdd-info`, `#idd-info` on `merchants/mandates`, 24 September 2026).
- **A section that moves out leaves its heading and anchor behind** as a one-line pointer, so old links survive (precedents: funding statuses; the merchants per-method scaffold of pointer sections, kept on 6 October 2026 when the user chose the rule over the trim). A reworded heading keeps its anchor (`{#no-code-web-banking}` under "Swan-hosted onboarding").
- **When a heading did leave** (the trims of 5 to 8 October 2026, the live mirrors of 9 December 2026 where live had dropped the sections, the reshapes of 14 and 21 December 2026), it left with a section cut on purpose and after this check: zero inbound links in `docs/`, `changelog/`, `src/`, `plugins/`, `static/`, the sidebars, and `redirects.js`, in both spellings (`route#a`, `route/#a`), plus in-page links, plus the production build's broken-anchor check (it caught two changelog links the grep missed). Branch-only anchors that were never live (`{#related}` footers) left with their section.
- **Old ids stay alive (rule from 21 December 2026, user's picks 1a and 2b).** A heading that was live and is renamed in place, or that was live with a generated id only, keeps the old id in a marker above it: `<span id="old-id" className="ia-old-id" />` on its own line, a blank line, then the heading. A section that moved to another page gets an entry in `old-anchors.json` (landing route, old id, new home), read by `src/components/OldAnchorLookup/`. Never list an id the landing page renders. Placement: a parent section's marker sits on the parent heading, never on its first child; twin pages that share a partial go to the page closest to the landing page; the glossary and `/preview/` pages are never the home of a link that lands elsewhere; a section that became a page goes to the page top. Docusaurus drops an id written on an H1: put the marker under the H1. Nothing extra is built for a browser without script: that reader lands on the page top, as before (user, 21 December 2026).
- **Cannot take an anchor:** an admonition title, and an indented `###` inside JSX (MDX reads `{#...}` there as an expression and the build fails). Seven such lines on `become-a-partner/country-coverage` and `closure/communications` stay bare; the checker does not flag them.

## 7. No-loss gate (run per domain, before deleting `topics/`)

1. **Inventory the legacy source:** list every file under `docs/topics/<domain>/` plus every shared partial/definition it imports.
2. **Map every heading:** for each legacy page, map each h2/h3 (and each table, admonition, diagram, footnote) to its destination route + anchor. Unmapped item = blocker, not a judgment call.
3. **Diff-read after the move:** compare the migrated page against its source; flag anything dropped, weakened, or merged away. Facts needing verification become comments on the domain's Linear ticket, not silent edits.
4. **Partials audit:** every `import ... from '..._*.mdx'` in the new tree resolves after the `topics/` cutover (all four partial tiers, and always inside `docs/` — §1).
5. **Image audit:** resolve every relative image path by hand or script; broken image paths do NOT fail the build.
6. **Redirects:** every legacy live URL has a redirect to its new canonical home (rules in §2).
7. Only then delete the legacy folder.

## 8. Per-domain order of operations, build gates, and audits

**Testing redirects: production build ONLY.** `@docusaurus/plugin-client-redirects` generates its redirect pages at build time — the `yarn start` dev server serves NONE of them, so every legacy URL 404s in dev by design. To click through redirects, run `yarn build && yarn serve --port 3002` and test against that. (Recorded 21 August 2026 after a dev-server check produced "Page Not Found" for every redirect link.)

Pre-flight: confirm canonical branch; confirm the authoritative migration map (the csv may not exist in the repo — verify, don't assume); confirm legacy source under `docs/topics/<domain>/`; decide the partial-relocation target; confirm `sidebars.ia.js` will get the full tree; confirm a `concepts/<domain>/index.mdx` hub exists (create before the flowmap pass); confirm needed glossary terms are registered.

**Accounts variant:** Accounts is already migrated (no `topics/` source), so it follows a RECONCILIATION pass instead: diff every Accounts page shape against the Users template (hub shapes, closing pathways, frontmatter, floors) and bring it into line; the no-loss gate (§7) applies to any content moved during reconciliation, minus the `topics/` steps.

**Pass 1 — structural IA:**
1. Build the sidebar block (§2) and the folder skeleton (§1).
2. Move content near-verbatim into the correct folder (folder types the page).
3. Fix links to resolving routes; align terminology with the Glossary.
4. Set frontmatter per the contract (§3).
5. Redirects per §2 (hand-add for moved pages only; categories are generated).
6. Build green after every change (gates below).

**Pass 2 — Content Pass (rollout by leverage):**
1. Rail-metadata backfill (audience first, then related).
2. Explorer links + Tabs on API guides.
3. Resource-table badges + legends.
4. Term pass: wrap the first unlinked jargon mention per page across the domain (mechanics in §5).
5. Hubs: create/upgrade concept hubs and flowmaps (recipes in §4, §9).
6. Clearer phrasing with ZERO information loss; DRY enforcement via cross-links (§6); SRP surgery where a page mixes concerns (§10).
7. Quality sweep (lede problems, heading/content mismatch, admonitions splitting lists, house-style misses, contradictions, enum casing verified per §10, malformed Mermaid).
8. Outward-freshness sweep (13 August 2026): check the domain against Slack `#announcements-product` and Linear "In Production" issues since the June 2026 fork — docs lag the product, and changelog-only sweeps miss Dashboard-side changes (precedent: the FRONT-1910 public-links split surfaced via Slack + Linear, not the docs). Findings feed the §10 freshness checks and the Appendix housekeeping list.

### Build gates
Run gates on `yarn build` — rail and route-resolution errors THROW only in production builds; `yarn start` merely warns. Production THROWS on: broken links, unresolvable `related`/`counterpart` routes, rail pages without a real h2/h3.

### Silent-failure checklist (end of every pass — the build catches NONE of these)
1. Broken relative image paths (resolve by hand or script).
2. `#anchor` mismatches (WARN only) — re-check inbound links per §6.
3. Unknown `<Term id>`s (render as plain text) — grep ids against glossary anchors.
4. Malformed flowmap JSON (page-level error box) — visually check every flowmap.
5. Partials imported from outside `docs/` (silently dropped by mirror and glossary).
6. `[llms-txt]` resolution warnings and `[md-mirror]` "Unhandled component" warnings in the build log.
7. Vale: advisory only — no CI hook, no yarn script. Run `vale` manually before review; extend `styles/Google/vocab.txt` for Swan nouns instead of rewording them.
8. **redirects.js `#anchor`-target sweep (13 August 2026):** grep `redirects.js` for `to:` values carrying a `#` fragment — each one is either the tell of a grab-bag merge awaiting dissolution (§10) or a split whose old deep links need precise retargets (§2). The sweep that found `account-holder-tasks` is the precedent. The 53 targets that carried a fragment on 21 December 2026 stay (user's pick 3a, §2): sweep the newer ones.
9. **Rail-reciprocity check (13 August 2026):** `related` rails are not auto-reciprocal — when page A lists B, check whether B should list A back. Precedents: add-account ↔ create-additional-account, onboarding hub ↔ account-holders hub.
10. **Orphan-page sweep (13 August 2026):** a routable doc absent from every sidebar renders fine at its URL but is unreachable by navigation — no build error, no warning. Sweep per pass: compare all non-`_` `docs/**/*.mdx` ids against ids referenced in `sidebars.ia.js`/`sidebars.js` (no `slug`/`id` frontmatter overrides exist to complicate this). Found: `cards/reference/card-fraud-types` (stub listed in its hub's LEDE but missing from sidebar AND hub flowmap — when adding a leaf, sweep every enumerating surface: sidebar, hub flowmap, concepts-spine branches).
11. **Sidebar edits never hot-reload (13 August 2026):** `sidebars.ia.js` is `require()`d by the watched `sidebars.js`, and Docusaurus neither watches nor cache-busts transitive requires — a running `yarn start` serves the stale nav tree indefinitely while the new page's URL renders fine (looks like an orphaned doc). Restart the dev server after ANY `sidebars.ia.js` change, and verify new leaves by clicking the rendered sidebar, not by grepping the file. Found via `concepts/billing/regulated-fees` (invisible post-split until restart).
12. **Contact-term detector (DOC-1589, 5 October 2026):** `grep -rnE "\bPIM\b|\bSAM\b|[Aa]ccount [Mm]anager" docs` stays empty. The contact channel is the Partner Support Request form, in text mirrored from live too.
13. **Known checker noise** is listed in the Appendix. Never edit a page to silence it.
14. **Orphan admonition marker (29 December 2026):** deleting an admonition by its opening line and its body leaves the closing `:::`, which renders as a paragraph of text; neither the checker nor the build flags it. After any admonition delete, compare the page's count of `:::` lines with HEAD, or search the built HTML for `<p>:::</p>`.

### Meaning-preservation checklist (end of every surgery round)
1. `git diff <session-start-sha>` and re-read every reworded hunk against the original.
2. Hunt the known failure modes: softened consequences (dropping "automatically rejected"), narrowed/widened claims (options lists), flattened role names ("Account Manager" → "Contact us"), send-vs-resend semantics on limits.
3. Deliberate deviations get flagged to the user and the domain ticket, never applied silently.

**Approval protocol:** apply clear fixes (phrasing, house style, DRY links, unambiguous bugs) autonomously and report; ask only for fact/API-value verification and contentious splits (as Linear ticket comments). Never commit or push; the user handles all git.

### Live alignment (rules of 16 November to 21 December 2026)
- **Standing rule (Max, 16 November 2026):** anything shipped on live (v2) from a Linear ticket is migrated into this branch (v3) as sessions stumble on it, whatever the domain, without asking.
- **Home of a live-only article (Max, 16 November 2026):** "They live in their own article along their technical counterpart if applicable." Each live article stays one page, beside the technical page for the same task; where no counterpart exists, the session picks the home from §1 to §4 and records it.
- **Method:** `origin/main` is a local ref, so re-read it first; the Appendix names the last tip mirrored. Judge each hunk against the FINAL live file, not the commit. A mirrored page is made by a script that applies only declared changes (frontmatter, heading anchors, link retargets, exact substitutions with an expected count), then compared word for word with live. House style goes on top. A slip on live is not copied; it is listed as a hotfix candidate, and its fix ships with the migration (Racene's reply of 3 November 2026 on DOC-1881 item 16). Fences are taken byte for byte and the Explorer badge is re-encoded from the fence. Values are checked in the schema.
- **Changelog:** entries are copied byte for byte with their links retargeted to branch routes; `changelog/coming-up.mdx` equals live's file. A dated announcement stays as live wrote it, even when the schema does not carry the announced `@deprecated` yet.
- **Never trust "checked present"** (19 November 2026): the audit that re-read every commit since the fork found row-level gaps in commits an earlier census had listed as present. Proof is a line-level script over the net diff (every live-added line matched against the branch tree, the unmatched ones read by hand), not a glance per commit.
- Repo config that differs from live (`.gitignore`, `.vscode/settings.json`, `CODEOWNERS`) is left alone: git merges it.

### Reader and brevity passes (method, 8 October to 28 December 2026)
- A reader pass lists each finding with its exact quote, the facts it carries, where each fact survives, and the final text, and reads it a third time at apply time.
- Proof after the apply: a token inventory against the baseline (code values, numbers, URLs, link targets, anchors, images, table rows, fences, steps, admonitions) in which every lower count is a deliberate change, then an adversarial meaning review of the whole diff.
- A value taken from the schema is introspected before it is written.
- A script pass (the same sentence twice, filler stems) cannot see a paraphrased repeat: that takes a reader.
- **Sentence-level pass over the whole site (28 December 2026):** batches of about 3,000 words, one reader and one adversarial checker per batch, every proposal read against the file before it is applied, and an apply script that refuses an `old` text not found exactly once. Then an adversarial check of the whole diff in slices, and a second reader over the edited text: the first pass left about 1.2 slips per 1,000 words (agreement, a referent that moved, a "(line N)" off by one, a twin sentence edited on one page only).
- **A second look never ends on its own edits:** the hunks touched after a quality check get their own check. Three of the 12 findings of the second check were slips made by the corrections of the first.
- **Stale proposals:** a fix applied between an agent run's launch and its review makes that run's proposal for the same line obsolete. The apply script's exact-match refusal is the guard; record the proposal as dropped.
- **Lists (28 December 2026):** an item that is a fragment takes no full stop, a code or link label followed by a phrase included (`- \`amount\` (in euros), meaning ...`); an item of the form "label: description." keeps it, whether the label is bold, a link, or code; "Attribute: possible values" fragments take none. A numbered step never opens with "First,", "Then,", "Next,", or "Finally,". Two exceptions in the country requirement tables (29 December 2026): a document name in its own language, listed after "For example:", takes no full stop (a name, not an item of the list), and one sentence split over several items by ", or" takes its full stop on the last item only (`france`, Proof of income).

## 9. FlowMap recipe (guardrail)

Pick the layout from the content; never dress a list of sub-page cards as a fake flow.

| Content | Layout |
|---|---|
| How a domain's concepts relate (overview, or a short chain on a hub) | `graph` / `map` |
| The whole domain model with every page (concepts hub) | `graph` / `outline` |
| A status machine as a strip | `graph` / `lifecycle` |
| Flat ordered nav list | `pathway` |
| Guides/resources nav by group | `lanes` (or `grid`) |
| Audience-split entry | `tracks` |

**The `graph` mode teaches relationships (user, 28 December 2026: the card rows were "not helpful at all"; "visual learning is a big focus for v3").** It lives in `src/components/FlowMap/Graph.jsx` and has three layouts; `chain`, `spokes`, and `spine` no longer exist (an unknown layout renders the error box, and docs-check reports it).

- **`map`:** `cols`, `gap` (px between columns, wide enough for the longest verb), `nodes` (`id`, `title`, `to`, `desc`, `row`, `col`, optional `span`, `rel`, `kind`), and `links`. A link is `flow` (an arrow on the backbone, with `verb` and optional `count`), `rail` (a card hanging under its owner; the relation is the `rel` of the hanging card), or `bus` (one or several cards joined to the cards under them, with an optional `verb` pill and an optional `link` in it). `kind: "main"` marks a backbone card; `kind: "outside"` marks a concept of another product: dashed, no `to`, never linked (the `related` rail is the cross-domain link).
- **`outline`:** `nodes` top to bottom, each with `title`, `to`, `desc`, optional `next` (`verb`, optional `count`, `say`), `pages` (`title`, `to`, optional `desc`), and `subs` (`rel`, `title`, `to`, `desc`, `pages`).
- **`lifecycle`:** `nodes` (`id`, `title`, `desc`, optional `end: true`), optional `starts` (`to`, `when`), and `edges` (`from`, `to`, `when`, `say`). A pair of opposite edges draws as two arrows; an edge that skips a status draws as an arc.
- **Every link, `next`, and edge carries `say`:** one full sentence that states the relation. It is what the `.md` mirror prints and what a narrow column lists under a status strip, so write it as a fact with a source on the page it links (Base rules), never as a label.
- **Copy on a diagram is docs copy:** a verb, a count, a `rel`, or a `when` states only what the linked page states. A relation the schema alone shows (a field, its plurality) is introspected first (§10).
- **Behavior:** the cards are server-rendered; the wires are measured and drawn in the browser. A diagram draws itself in once when it enters the screen; pointing at a card, or focusing it with the keyboard, lights its links and dims the rest. `prefers-reduced-motion` turns the motion off. In a column narrower than 34rem the diagram becomes a list with the relations written out, and no wire.

**The path of a landing hub is headed `## Learning path` (user, 28 December 2026), on `/build` and `/get-started`, with the anchor it already had: "Your path" told every reader to take it, and a reader who knows banking APIs or the product does not need to. `## Find your path` on the product overviews stays: there the reader picks a track by audience (§4).** Its fence carries `"variant": "learning"`, which draws a stepper (filled dots, tinted rail): a sequence to follow. `<LearningPath>` wraps the heading and the fence in a quiet card (white, a grey line; user's round 2 pick, 28 December 2026), so the path reads as one block next to the tinted shortcuts band; the lede that introduces the path sits right above the card. The plain pathway (outlined dots, grey rail) stays the look of an `## In this section` list.

**A pathway row that stands for several pages names them (28 December 2026, user's pick 2B, "applies to every docs page using the same module").** A row whose target is a chapter or a sub-hub (a sidebar category with pages under it) carries `pages: [{ title, to }]`: every page under it, with its sidebar label, in sidebar order; a nested sub-hub counts as one entry. `pages` takes the place of `desc`, so the row keeps its height, and the sentence goes only when the page body or the linked hub still states its facts (Base rules). A row that is one page keeps its sentence. Left as one row on purpose: a dual-path chooser (the chooser page names both paths, §4) and a step of a process list (`capital-deposits/process#actions`, `memberships/language#language-cards`). A `tracks` item keeps its one-line `desc` even when it targets a hub: a track is a curated shortcut, never coverage (§4). Check a new or edited pathway with `census.mjs` (`.claude/handoffs/assets/2026-12-28-build-hub-shortcuts/apply/`), which matches every row against the sidebar.

Leaf concept pages need no flowmap; only hubs and the domain overview do. A malformed flowmap spec renders as a page-level error box, not a build failure (§8 checklist). No hub flowmap item points outside its own domain: the `related` rail is the cross-domain link (11 September 2026). A `graph` fence reaches the `.md` mirrors as text since 28 December 2026 (its `say` sentences, then the linked concepts, pages, or statuses; `renderConceptDiagram` in `plugins/md-mirror/mdToMarkdown.mjs`). The other flowmap modes still reach them as raw JSON; they become a text list after v3 ships (Racene, 8 December 2026; follow-up ticket to open).

## 10. Content Pass surgery catalog (settled 11–12 August 2026)

Detection heuristics and the settled fix for each recurring page disease. Precedents in Accounts unless noted.

### Splits and merges
- **And-title smell:** a concept page titled "X and Y" over two unrelated objects splits into one page per object, each paired with its guide via `related`. Precedent: "Statements and bank details" → `account/statements` + `account/bank-details`. Redirect per §2 (split → primary).
- **Embedded status machine:** a status diagram + table living mid-page in a concept narrative extracts to its own statuses leaf (shape per §4); the flow-owning page keeps its sequence diagram; the two pages exchange one-line pointers. Precedent: `account-holders/verification` → `verification-statuses` (auxiliary tables tightly coupled to one status, like `WaitingForInformation` requirements, move WITH the statuses).
- **Stub leaf:** a leaf of only bullet lists (~20 lines) merges into its hub with a redirect; hubs are the home of "why use this" content. Precedent: `multiple-accounts/benefits` → hub.
- **Fat hub:** an overgrown concept hub sheds facet leaves, split by page TYPE — prose model → concept leaf, long API-object list → resource page — and keeps one-line pointers. Precedent (Users): consent hub → `sca.mdx`, `server-to-server.mdx`, `reference/sensitive-operations.mdx`.
- **Model facts squatting on operational pages** move to the owning concept or hub: `versioning` → memberships hub; `remove-identification` → permissions; "Company accounts"/"Unlimited memberships" → memberships hub.
- **Ops-guide candidate:** a single-path API guide whose task also exists in the Dashboard → `git mv` to `<task>/using-the-api.mdx`, add the chooser as `<task>/index.mdx` (legacy URL resolves to the chooser — no redirect, §2), add `from-the-dashboard.mdx`, flip the sidebar entry to a `cat(...)`. Precedent (Users): export, deactivate.
- **Reframed pages keep their slug**; titles name the precise API object (invitation **notification**, not invitation). Precedent: `resend-invitation`.
- **Type-mixed guide:** a guide that is mostly regulatory/model exposition plus lookup tables sheds that block to ONE concept leaf — rules and their tightly-coupled classification tables move together (statuses-page logic), resisting a three-way concept+resource scatter of a single concern. The guide keeps its slug (no redirect), its task content, and states the boundary fact with the link as the text (§6 tail-pointer rule). Detection: the owning concept links OUT to the guide for the fact (§ Misplacement, link-graph inversion). Precedent: `guides/billing/compliant-billing` → `concepts/billing/regulated-fees` (13 August 2026; `fees.mdx` delegation un-inverted, "billing model" inbound link on card-packages retargeted to the concept hub).
- **Grab-bag dissolution:** a "tasks" page that is several legacy pages merged behind anchors (redirects.js targeting `page#anchor` is the tell) dissolves back into one leaf per task; tail-pointer sections (a one-liner linking to a dedicated chooser) are dropped, sandbox sections move to the domain `sandbox/` folder, and each legacy redirect repoints DIRECTLY at its new leaf (no chaining through the dead page). The dead URL needs no redirect if it never shipped to live. Precedents: `onboarding/account-holder-tasks` → `guides/account-holders/{add-account,get-verification-status,request-first-transfer}` + `sandbox/account-holders` + export chooser moved to `account-holders/export/` (13 August 2026); `guides/capital-deposits` hub `#france` walkthrough → `capital-deposits/deposit-capital` leaf, three tail-pointer sections dropped as verified duplication (13 August 2026 — the variant where the grab-bag is a HUB that stays: only the merged content moves out, the hub itself is trimmed, not deleted).
- **After moving sections into a page, re-judge the destination page as a whole** against the page shapes (21 August 2026: `admin-change` became a three-purpose page and was split again the same day).
- **When not to split** (8 October 2026): a per-method leaf whose siblings are single leaves stays one page (sibling parity), and so does a shared-model page. A consolidation that would rebuild the fat page elsewhere under colliding anchors is refused (`merchants/r-transactions`, 24 September 2026).
- **A trim is not a split:** a page that "reads long" about one mechanism loses its repetition (one fact illustrated several times, a callout that restates the lede, a pointer said three times) and keeps every fact once (5 to 8 October 2026). Base rules, Precisions, set the limit.

### Misplacement detectors
- **Link-graph inversion:** if the concept that OWNS a fact links out "for all details" to a page that doesn't own it, the content is on the wrong page. Precedent: Limited-account transfer restrictions lived on `first-transfer`; moved to `type-and-level`.
- **"When to use X" h2 on a guide** is conceptual exposition: move it to the owning concept; the guide's lede keeps a one-line pointer. Precedent (Users): SCA rework.
- **Enum list outside its statuses page:** three or more backticked enum members in a bullet or cell collapse to a link to the statuses page (deprecated-value handling in §4).
- **Repeated per-item boilerplate:** N sections each restating trigger/configuration/template collapse to ONE shared section up front + a per-item delta line. Precedent: verification notifications (4 emails → `## Configuration` table + "Account information included" per email). Zero information loss: every varying cell must map to a delta line or an exception note.
- **Procedure on a concept page** (23 September 2026): an `explorer-badge`, a GraphQL or JSON fence, Tabs of steps, or numbered reader steps on a concept page is guide content, because concepts hold no procedures (§1). A Mermaid model or a definition partial on a guide is concept content. Not a procedure: a numbered list of what Swan does, Tabs of scenarios. Other tells: a stub under 30 lines, a hub over 150 lines.
- **Sandbox content on a concept page** moves to the domain's Sandbox guide, with a link back.

### Schema checks (expanded rule, 12 August 2026; tooling updated 13 August 2026)
Any question the schema can answer gets checked proactively, not deferred to the ticket: status-to-object attribution (`Verified` is `AccountHolder.verificationStatus`, NOT an `AccountStatus`), field names and plurality (`Account.statements`, not `statement`), mutation/rejection existence, enum values. **Fast path (preferred): the Swan Partner GQL Search MCP** — `introspect-graphql-type` returns live, verbatim SDL including `@deprecated` directives (no clone lag, no summarizer paraphrase); `search-graphql-schema` finds types by keyword. The Swan Docs MCP (`search-docs`) does the same for live v2 pages. Fallbacks when MCP is unavailable (headless/cron runs): grep the local clone `~/Documents/api-reference/docs/{enums,objects,mutations,queries,unions}/*.mdx` (values sit as `<b>Value</b>` between "Values" and "Member Of") — but the clone lags FAR beyond its snapshot date (22 May 2026 clone is missing the entire March-beta onboarding API); an absence or discrepancy is only real after confirming live, via MCP or `api-reference.swan.io` WebFetch (curl is blocked). Watch deprecation notes: live may hold BOTH a deprecated shape (`status: StatementStatus`) and its replacement (`statusInfo`); docs should match the NEW one.

### Freshness checks
- Future-tense feature sections ("will be available", "released in <year>") get cross-checked: against the schema (the object may already exist — `WebBankingSettings.canOpenAccount` does) and against the docs themselves (a "coming up" item whose page already shipped is an unambiguous fix).
- Past-dated "upcoming" notices (breaking-change dates that have passed) need confirmation the change actually happened before removal — deploys slip.

## 11. AI-reader layer (llms.txt + .md mirrors)

- The sidebar is the canonical set for `llms.txt`: a routable page in no sidebar is invisible to LLM readers (warns, never fails). A NEW top-level sidebar must also be added to the hardcoded `SECTIONS` list in `plugins/llms-txt/index.js`.
- Every non-underscore `.md(x)` under `docs/` is republished at `{URL}.md`, sitemapped, and advertised in robots.txt — no opt-out key. A draft page committed under `docs/` becomes a crawlable artifact.
- Any NEW MDX component needs a renderer in `plugins/md-mirror/mdToMarkdown.mjs` (+ `yarn test`), else mirrors degrade with "Unhandled component" warnings. Six mockup component names (AudienceMetaBox, LearningPathColumns, PathPickerCards, ConceptsGrid, RelatedProductsGrid, TypedRelTag) render as TODO comments — do not use them.
- Explorer badges must carry the REAL base64 query: the mirror decodes `?query=` into a `graphql` fence, so a stale badge ships a wrong example to AI readers.
- The mirror drops the old-id marker span (§6), renders `<DataModel />` as a list of links, and resolves only a bare `{props.x}` in a partial (§1), inside `<code>` too (29 December 2026).
- **A table cell takes inline content only (rule of 29 December 2026).** The mirror writes block content in a cell on one line: a list as an inline HTML list (`<ul><li>item</li></ul>`, nesting kept), and a paragraph, a `<center>`, or a partial as its text, with `<br><br>` between two paragraphs. A code block or a table in a cell is still left out, with no warning: judge a new cell shape by the built `.md` file, never by a quiet build log. An HTML list whose `<li>` lines sit on one line each renders as a Markdown list.

## Appendix: state, not doctrine

What is true of the branch today: where it stands, what is open, and what is settled and must not be flagged, asked, or "fixed" again. One line per item, with who and when. The evidence behind each line (sources, quotes, counts, files) is in `MIGRATION-LOG.md`, under the entry of the date given. Rebuilt on 28 December 2026 from the 43 dated entries and the five open-item lists now in the log.

### Where the branch stands
- **Live alignment:** mirrored up to `f645235fca` (DOC-2075, 23 December 2026: Sandbox updates), mirrored on 28 December 2026. The next pass starts after `f645235fca` (§8, Live alignment).
- **Reviewer answers** up to 8 December 2026 are applied on Accounts (DOC-1879), Cards (DOC-1880), Payments (DOC-1881), and Users (DOC-1882).
- **Developer resources (DOC-1884):** reshaped 14 December, checked against live and trimmed 21 December 2026.
- **Get started (DOC-1883):** reshaped into one path, 21 December 2026.
- **Site-wide (DOC-1834):** old deep links (21 December), top nav (22 December), ledes, the script pass for repeats, and both parts of the reader pass for paraphrased repeats (Accounts, Cards, Users, Get started), all on 28 December 2026. Get started got a second full read the same day, by one reader holding the whole section (user's picks). The sentence-level pass (28 December 2026) and the fact pass over its leads (29 December 2026: 344 edits on 183 pages, each traced to a source) followed.
- **Placeholders (counted 28 December 2026):** six seeded placeholders, all Accounts from-the-dashboard leaves (`closure/get-closure-info`, `ibans/get-info`, `documents/upload-transaction`, `account-holders/get-verification-status`, `onboarding/manage-onboardings`, `funding/get-info`). No WIP placeholder is left; `_wip-placeholder.mdx` stays for the §1 rule.
- **DOC-1589** stays open until the branch merges, then closes as "done via DOC-1834". **DOC-2027** holds four stale API descriptions (`returnTransaction` scope, `CancelMerchantPaymentInput.amount`, `FnciColorCode` expansion, `Query.transaction` token note).

### Open: waiting on a person
Linear renumbers a pasted list: match a reply to its question by content, not by number (16 November 2026).

1. **Martin (capital deposits):** the "has at least opened their link" condition for finalizing a shareholder onboarding with the API, and whether shareholders see their IBAN in Web Banking. Until then the facts live dropped with its old walkthrough stay on `guides/capital-deposits/deposit-capital`.
2. **Racene:** one canonical support URL. `supportform.swan.io` (DOC-1589; 29 links in 24 files on 28 December 2026) and `partner-support.swan.io/hc/en-gb/requests` (53 links in 33 files; `get-started/get-help` presents it as the partner channel) coexist. Not unified by analogy. Found on 29 December 2026: Support calls `support.swan.io/.../requests/new` the end-user form (Florian Contant, 21 December 2026), and `supportform.swan.io` redirects to `support.swan.io/hc/en-150/requests/new?ticket_form_id=18444696903837` (INF-7948). The ask in one line: is `partner-support.swan.io/hc/en-gb/requests/new` the one address for partner requests (also for `go-live/project`, `verification-of-payee/incoming-requests`, and `direct-debit/r-transactions`)? Also DOC-1880 comment item 10, with no answer recorded.
3. **Hadrien Grandgeorge or Hortense Bremilts (Cards):** the recycled-PVC types on `guides/design/custom` stay as live says, unconfirmed (DOC-1880 item 4). Hadrien's reply of 12 November 2026 settled the shipping delay: read it before asking about the types.
4. **Max:** the setup files outside the repo still name `docs/get-started/set-up-swan/glossary.mdx`; open the follow-up ticket for flowmaps as a text list in the `.md` mirrors. Three slips in the setup files, found on 29 December 2026 and not edited: `~/.claude/swan/knowledge/glossary.md` line 25 expands SEPA as "Single Euro Payment Area" (it is "Payments"), its line 43 defines SDD with the Internal Direct Debit definition ("Transactions between two accounts in the same Swan project"), and `peer-review.md` line 81 writes "Partner support request form" in lowercase (settled: "Partner Support Request form").

Closed on 29 December 2026: the Belgium CV/SC question (Maxime, DOC-1879, 14 December 2026: the row left the Companies table and stays under Cooperatives) and DOC-1881 items 2, 4, and 6 (Louis, 1 December 2026: "The 30 min gap is intentional", and the declare-mandate text stays as it is; Alexandra, 4 December 2026: the incoming international section follows her text).

**Asks left by the fact pass (29 December 2026), by owner.** One line per ask: the page, the question, then what was found. No source settles them, and none is posted: the reviewer comment waits for the user's preview link. The searches and quotes behind each line are in `.claude/handoffs/assets/2026-12-28-verbiage/leads/` (`asks.md`, `open1-research.md` to `open6-research.md`, `late1-sorted.md` to `late3-sorted.md`).

**Maxime Sourdin (onboarding, identification, country requirements)**
- `guides/documents/request-collection-review/using-the-api`: does "only call the mutation if the onboarding is finalized and the account holder exists" still hold? The service clone of 6 February 2026 checks the collection status only; DOC-2062 is on hold.
- `guides/documents/upload-onboarding/using-the-api`: is the "API" collection mode also needed for the API upload? His reply of 1 December 2026 settles the Dashboard path only.
- `concepts/onboarding` (steps table): does finalizing the onboarding now request the document review itself? ONB-3227 (27 May 2026) says so; the table has the review request at step 6.
- `country-requirements/index`: does the account holder always provide the Articles of Association? `italy` says "Retrieved by Swan." and `belgium` "Retrieved from CBE" for the same document.
- `country-requirements/france`: a pay slip from the last month, the last 2 months, or the last 3? The page gives two limits; the Notion "Proof of Income documents" list says less than 2 months.
- `country-requirements/france`: is proof of registration asked of every association, with Swan fetching the JOAFE announcement itself and asking the user only in Alsace and Moselle? Only a Notion procedure says so, and it is partly visible.
- `country-requirements/france` and `netherlands` (PEP form rows): add "(based on your communication preferences)" to "Swan sends this form to the user"? The email depends on the project's collect mode (Frédéric Godin, Slack, 30 October 2026); nothing on the PEP form itself.
- `country-requirements/germany`: who gets the documents of German companies and self-employed users? Live says Swan retrieves them for companies and self-employed users provide them; the branch has neither sentence (gone since the import commit, no pick on record).
- `country-requirements/germany`: is the "Steuerbescheid" the tax return or the tax office's notice? The label says "Tax declaration", the detail says "Must be issued by the tax office".
- `country-requirements/italy`: is the UBO certificate called "Dichiarazione del titolare effettivo"? "Visura ordinaria" is the register extract (SOP Italy). Also: is "Sindacato dell'abitazione" the right name for a homeowners association?
- `country-requirements/netherlands`: which document "must be in color" in the Power of Attorney row, the power of attorney or the ID?
- `onboarding/partials/_company-related-parties`: is `taxIdentificationNumber` required for a `LegalRepresentative` in Germany and Italy, or only under note 10? The schema says "if applicable".
- `_shared/partials/_self-employed-id-recs` (France): list "Expert + first transfer" beside QES? He calls it an edge case ("Expert only works if combined with a first transfer").
- `users/reference/identity-methods/pvid`: does PVID accept the Croatian identity card and passport? The March 2025 sheet says yes; DOC-2015 added the residence permit only.
- `users/reference/identity-methods/expert`: is Australia missing from the Oceania table? Live lists it for PVID and QES only.
- `guides/account-holders/request-first-transfer`: are all third-party platforms refused for a first transfer, or only some? The guide says all ("like Lydia or PayPal"), the concept page says "Not all".

**Natalie Czyzowicz (users, consent, memberships, account lifecycle)**
- `guides/memberships/fix-binding-error`: can a user fix `phoneNumberMatchError` themselves by updating their sign-in number? Live says yes in one case; the email half is tracked by DOC-1921.
- `reference/memberships/membership-fields`: is `consentRedirectUrl` optional for view-only memberships? The schema has it nullable on `AddAccountMembershipInput` and required on `UpdateAccountMembershipInput`.
- `get-started/partner-operations/sso`: does any identity provider that supports OpenID Connect work, or only SAML 2.0? Her Notion FAQ says SAML 2.0; the setup guide lists "Custom OpenID".
- `users/concepts/user/login`: does a returning user on a known device type their phone number again? Live says "every time", the branch "every first time" (added 24 July 2026 with no source).
- `users/concepts/consent/server-to-server`: whose consent is it in "With consent, you can also impersonate the legal representative with a project access token"? And why are `closeAccount`, the digital card mutations, and the trusted beneficiary mutations not eligible? The page gives one reason (sensitive information) for all of them; the code holds a flag with no comment.
- `users/guides/sandbox-identifications`: must a Sandbox user be "linked to your project" before a simulation? Benjamin Grall says the project doesn't matter; Kouceila Rahmani (6 October 2026) says to attach the user first.
- `users/guides/user-operations/troubleshoot-passcode-reset`: is "Ask the user to log in again." the login of step 2, or one more before it?
- `concepts/closure/processes` and `guides/closure/manage-closures`: with the partner-only communication preference, does the account holder get the 60-day notice from Swan? DOC-749: the first email goes to the partner; Amir Haddad (1 December 2026): the holder is told on the closure date.
- `concepts/closure/processes`: does a liquidator or notary closure go straight to `Closed`, or through `Closing`? The back office has "Close immediately" (ACC-1949); the archived process page says `Closing`.
- `concepts/closure/reason-codes`: who asked for a closure with the old code `PartnerReason`? The page says the account holder or legal representative; the schema says "initiated by the partner".
- `concepts/multiple-accounts/shared-details-and-management`: are additional accounts view-only in Web Banking, or only visible there after you create them?
- `payments/concepts/open-banking`: in "Most TPPs can perform up to 4 refreshes per day", is it the account data that refreshes four times, not the token? EBA Q&A 2018_4210 limits data access without the user to four times in 24 hours.
- `payments/concepts/open-banking` (or Martin): can Xero reach Swan today, and through which provider? In June 2025 it couldn't (Tink); the Notion page gives Yodlee, and its list of registered TPPs has neither.
- `_shared/partials/_sca-open-rules`: did the iframe, popup, and WebView block go live on 31 December 2026? FRONT-2073 and FRONT-1974 were not live on 2 November 2026, and two partners asked for more time (10 December 2026). If yes, the tense changes.

**Vinicius Bonemer (cards)**
- `cards/reference/card-settings` and `concepts/virtual/single-use-cards`: on a one-off single-use card, does a custom `cardContractExpiryDate` replace the 30-day default? The schema, the changelog of 17 July 2025, and the card service say yes; the page says the default wins (the line came from our own DOC-597 plan, never confirmed).
- `cards/concepts/digital`: is certification needed for every use of Apple Pay and Google Pay, or only to add cards from the partner's app?
- `cards/guides/digital/transition-provisioning`: the info box "Retrieving the `walletId`" may be moot now that the query filters on the status: remove it?
- `cards/guides/design/standard`: on which date does the `cardDesignRevamp` flag replace these steps (FRONT-2399 to FRONT-2402, FRONT-2481)?
- `cards/guides/design/custom`: where does the additional line print on a custom card, and on which side? "Under the cardholder name" (2023 text) and "below the card number" (2024 text) are both on live.
- `cards/guides/products/configure-card-product`: does **No package** come with base fees, or without them?
- `cards/concepts/physical/delivery-and-shipping`: does Monaco (`MCO`) belong in the list of codes shipped as France?
- `cards/guides/physical/view-info`: is `isPINReady` `true` during the extra 24 hours? And is the rule "created before 19:00" or "when the card is `ToActivate`"? (DOC-603, CARD-3512.)
- `cards/reference/insurance-and-claims`: add that the two baggage covers share one €800 cap per event? The insurer's notice says so (quoted in Slack, 25 February 2026).
- `cards/reference/spending-limits`: has an API check been added since May 2026 for a limit above Swan's own? (Mia Khoury, 29 May 2026: none.)
- `payments/guides/cards/disputes-and-chargebacks`: is the evidence table for the merchant or for Swan? Which documents does an ATM withdrawal dispute need? Who gets a phishing claim on a card with a package: Swan within two business days (`insurance-and-claims`), or the insurer (Romane Asselineau, 2 December 2026)?
- `payments/guides/cards/get-enriched-info`: is `"carbonFootprint": "2.2"` a realistic value in micrograms?
- `payments/guides/sandbox/cards`: is the Sandbox cap of 10 billion in euros?

**Merchants PM (Louis Rosius, Yasmine Nahdi)**
- `concepts/merchants/statuses` and `payment-methods`: can a `PendingReview` payment method be updated? The two pages disagree, and so do two Notion pages (the validated one says only while `Enabled`).
- `guides/merchants/partials/_guide-request-steps`: can a payment method be requested for a `Rejected` or `Disabled` merchant profile? The step says "regardless of the status".
- `concepts/merchants/partials/_dd-returned`: how does a merchant contest an Internal Direct Debit return? Notion: "Partners ask for refunds through Swan support, since there is no partner API."
- `concepts/merchants/mandates`: must a mandate show the SEPA Creditor Identifier? A Notion diagram and PAC-1599 point to yes; the table has no row for it, on live either.
- `concepts/merchants/internal-direct-debit`: is the cancel cutoff 12:00 on D-1 (docs) or until booking (code, per Notion)? Is the mandate really optional for Standard ("the payment service always needs a mandate to initiate")?
- `guides/merchants/in-person/cards/create-payments` and `concepts/merchants/in-person-cards`: are the transactions created with the merchant payment, or after capture? The two pages word it differently.
- `reference/merchant-rejection-reasons`: is a check still rejected with `EndorsementMissing`? Notion keeps the rejection; DOC-595 (2024) says the signature is no longer asked for, and two pages still ask the merchant to sign the back.
- `guides/merchants/in-person/cards/setup`: which page is "Apple's guide"? No link on the branch or on live.
- `guides/merchants/in-person/cards/initialize`: after the terms screen is declined, who retries, the user or the app?
- `accounts/concepts/funding/statuses`: is a funding source usable only once the external account is `Verified`? PAC-188 (2022): verification isn't considered for SDD B2B sources (see "Open: ours", item 17).
- `accounts/concepts/funding/sources`: funding by credit transfer carries "no risk": no risk of what?

**Théo Gerentes (credit transfers, VoP)**
- `payments/reference/sepa`: add Serbia, Guernsey, Jersey, and the Isle of Man to the countries table? All four are in the EPC list (EPC409-09 v8.0, 24 December 2025).
- `guides/credit-transfers/troubleshoot-transfers` and its two twins: one public wording for how long a SEPA Credit Transfer takes. Settlement is D+1 (Notion); "three to five business days" comes from the DOC-1823 draft; he wrote on 19 October 2026 that Swan doesn't commit on settlement times.
- `concepts/credit-transfers/sepa/r-transactions`: which account is debited when an incoming transfer is returned? The Notion example conflicts with the page.
- `concepts/credit-transfers/statuses`: which status does a Standing Order take after its `lastExecutionDate`? The page says it stays `Enabled` until canceled.
- `concepts/open-banking/ais`: does Swan fill an empty SEPA Credit Transfer label for every channel, or only in Web Banking (`label-and-reference`)?

**Alexandra Davidson (direct debit, mandates, statements)**
- `guides/direct-debit/manage-mandates`: should the closure row say outgoing, not "incoming SEPA Direct Debits"? And for B2B, "canceled, then registered and approved again" in place of "updated and approved again"? Support recommends cancel and re-register since September 2026.
- `guides/account-operations/generate-statement`: do a PDF and a CSV for the same dates and language count as one statement?

**Martin Vallade (capital deposits, VoP)**
- `guides/capital-deposits/deposit-capital`: does "if your integration supports this" cover the Dashboard upload only?
- `guides/capital-deposits/create-case-v2` and `update-company`: does `createCapitalDeposit` fill `accountHolderOnboarding`, and when do the deprecated `companyOnboarding` and `Shareholder.onboarding` go? (The sample rewrite is under "Open: ours", item 39.)
- `reference/capital-deposits`: are the host's identity document and proof of address needed only when the legal representative isn't a shareholder? The refusal codes carry no such condition.
- `payments/concepts/verification-of-payee/incoming-requests`: does "payee identification types with a Swan BIC" mean IBANs with a Swan BIC?

**Racene Ratnaswamy**
- `guides/memberships/admin-change-requests`: in "Otherwise, gather this information", which information? Same words since DOC-1820 and on live.
- `become-a-partner/brand-communication`: "sell and present Swan's commercial offer as your own, without any obligation to mention Swan" against "You can't sell payment services": which holds? DOC-1039 waits on Compliance.
- `become-a-partner/restricted-businesses`: "Hunting equipment, excluding weapons, for example hunting clubs": make it "and hunting clubs"? Her reply on docs PR 707 was not read (GitHub unreachable from the sandbox).

**Félix Guiony (Dashboard, tools, billing) or a look at the product**
- `build/tools/mcp-servers`: does Claude Desktop accept a remote server set by `url` in `claude_desktop_config.json`? Anthropic's and MCP's pages document that file for local servers only.
- `build/tools/api-explorer`: where does the reader click to open the menu ("clicking around your logo or user type")?
- `guides/account-holders/manage-verification`: is the button **Request review** or **Request document review**? Three pages use two labels.
- `payments/guides/sandbox/merchants`: do the two merchant Event Simulator forms end with **Simulate**? 18 other step lists do.
- `get-started/become-a-partner` (with Compliance): can a partner charge users itself for the nine listed operations? Compliance (31 January 2024): "no banking fees charged directly by the partner"; `regulated-fees` allows billing for preparing payment orders.

**Other owners**
- **Aryna Lisok:** `guides/account-holders/verification-renewal`: is "a unique email address" one partner address used only for verification renewal emails? MON-1: one "Partner contact e-mail" field per project.
- **Owner to find (coverage maps):** `become-a-partner/country-coverage`: whose presence is "the presence of the provider in each country"?
- **Tracked elsewhere, not asked again:** `concepts/documents/statuses` `MissingSignature` "signed or dated" (DOC-1940).

### Open: ours to do
**Accounts**
1. One shape for multi-variant API guides (`documents/get-info/using-the-api`, `bank-details/using-the-api`; also the step nesting of `upload-transaction` and `upload-onboarding`, and the h3 Payload on `memberships/export`): settle one, or convert to Tabs.
2. Country-requirements pages show entity types as consecutive h2 sections; §4 suggests Tabs (precedent `ibans/local`). Decide before converting.
3. The 11 byte-identical reason-code rows shared by `reference/capital-deposits` and `closure/reason-codes` cannot come from one partial (§1): accept the double upkeep with a sync note, or restructure one side.
4. `multiple-accounts/shared-details-and-management` bundles four concerns (details, management, billing, Web Banking access). The split waited for the `canOpenAccount` answer, applied on 16 November 2026 (PM replies of 29 September 2026).
5. `change-admin/from-support-center` is the only home of the IBAN country to identification level table and of the full-permissions invitation fact; the admin-change concept should own them.
6. Onboarding create trios (company, individual): blocks between the lede and the picker, no `## Before you start`, API leaves without `## Guide` and `## Mutation`, and `_prereqs-create.mdx` is misnamed.
7. `company/requirements` restates facts the resource pages own (related-parties rules, the legalForms tip, the `monthlyPaymentVolume` enum).
8. Title differs from H1 on `sandbox/documents`, `sandbox/funding`, `concepts/funding/statuses`, and the two onboarding requirements pages ("Requirements and fields"): harmonize per the memberships precedent (title equals H1).
9. Statuses diagrams: `account/statuses` and `onboarding/statuses` use a flowmap lifecycle where the other six machines use Mermaid (§4).
10. Borderline stub leaves: `account/transactions` (a cross-domain pointer) and `ibans/main`.
11. Statuses sits mid-list in the onboarding, memberships, documents, and funding sidebar categories (§2 order rule). Check the funding hub's pathway against its sidebar at the same time (§2, §4).
12. Sweep the Users and Accounts API guides with `_environments.mdx` (§4); `guides/ibans/validate` still carries its own note.
13. No prerequisites block on the export-user-data trio, the two create-onboarding `using-the-api` guides, and `capital-deposits/create-case`: confirm the token rule, then add the shared partial.
14. Definition partials used by the glossary only (for example `_iban`, `_account-funding`, `_billing`): consume them on the owning concept (§5), and rebalance the Terms.
15. Account opened notification: Martin answered "three options" on 29 September 2026 (log, 16 November 2026), while `account-holders/notifications#configuration` lists four configurations. Check the page against his answer.
16. The capital-deposits guides hub renders each leaf's prereq partial in its three summary sections: first candidate if the hub is flagged as long.
17. Quality notes of 25 August 2026 still standing on 28 December 2026: the `memberships/notifications` lede over-promises its scope; the funding statuses mandate subgraph label "Can use source" overstates; the Users concepts hub fragment descriptions; member versus membership naming on `add-one` and `add-multiple`.
18. `ibans/add-virtual/from-the-dashboard` has no screenshot (images decision pending since 13 August 2026).
19. FRONT-1910: an internal review found that the update-mode Dashboard wording lacks the data-exposure warning of create mode, and that the docs "Learn more" target should clarify it. Not recorded as handled.
20. "Swan-hosted onboarding" has no glossary id: register one if a third page adopts it (today: `reference/onboarding/{company,individual}-onboarding-fields`). The shared field-list partial waits for DOC-1689 (V1 and V2 differences).

**Cards**
21. The two dual-path trios `guides/lifecycle/{export,update}/`: the anchor and prereq-partial sweeps are not recorded as done.
22. The "Status flow" and "Status definitions" split on the statuses pages (§4) is not recorded as retrofitted.
23. `images/cards/cards-configure-create-1.png` shows the old grid with a "Create a new card product" tile.

**Payments**
24. The Guides category `Payment cards` and the Merchants sub-category `Profiles` have no hub or link.
25. Empty-header badge tables (§4) are not recorded as retrofitted.
26. One badge owes a rebuilt superset (the fence plus the dropped fragments, schema-checked): `credit-transfers/international/initiate`. `international/get-transaction-forms` was rebuilt on 29 December 2026 as live's superset plus `accountId`.
27. Writer checks: a Sandbox project-token call of `suspendReceivedDirectDebitMandate` and `enableReceivedDirectDebitMandate` on a Core mandate (the enable guide asks for a user token in every case until tested); the field and enum casing of `SimulateIncomingInPersonCardAuthorizationCardDetails` on the Explorer (the 21 December 2026 mirror of DOC-2003 took live's examples, with `scheme: Visa`).
28. `_shared/partials/_iso-8601.mdx` carries `requestedExecutionAt` wording: wrong for a future consumer without that field (two consumers today, both right).
29. No source for the IDD `RefundRequestedByDebtor` resolution "None. The return settles the refund." on `merchant-rejection-reasons`.
30. Three items held for the DOC-1881 comment in September and October 2026 with no close on record: whether `transactions#transactions-sharing-info` (PSD2, 180-day SCA) belongs on the Transactions hub or on `users/concepts/consent`; "Impossible to match" on `incoming-requests` against "Verification not possible" on the VoP hub and guide; what Swan sends when `reference` is empty (`label-and-reference` says "something similar to your transaction ID").

**Users**
31. PVID and QES regional prose lists to the Expert-style country matrix (deferred 13 August 2026). Left as they were on 9 December 2026: on Expert, live lists French Polynesia in the first table and has Sint Maarten and United States of America rows (both cells of each row are empty on live, checked 29 December 2026); on QES, live writes "Belgium*".

**Developer resources and Get started (no source found, same text on live unless stated)**
32. `Uninitiated` as the identification status of a new Sandbox user (`sandbox-walkthrough`); the API Explorer limits 10, 1000, and 3 (`tools/api-explorer#limitations`); the payment control **Secret** setting ("add it to your `x-swan-secret` header", while Swan sends the header) and who enables **€0 authorizations**; the Dashboard steps at `webhooks#create-dashboard` (from a guide live deleted in February 2024); whether the rate limit counts per endpoint or across all; the undated "Bug" note at `errors-rejections#using-rejections`; the **Create identification** tab missing from step 2 of `sandbox-walkthrough`; the Mastercard principal member line on How Swan works (only source: the live Welcome page).
33a. DOC-2075 on live leaves three passages out of step with its own new flow (access starts with the Talk to an expert form, and Swan creates the Sandbox project): `go-live/project#statuses` has Swan create the project and then schedule the meeting, while the access text has the expert talk first; `go-live/activate` steps 2 and 3 still send a partner who already has a Dashboard to a first talk and ask for the project ID; `get-help` describes the expert form without saying access starts there. Same text on live. Read the DOC-2075 ticket and its comments before asking Racene (28 December 2026). Also: `restricted-businesses` still says "ask your Swan point of contact" (prospects may have no access to the partner form, so not changed by analogy).

**Site**
34. The page scrolls sideways at narrow desktop widths because of the right rail (`.ia-rail`; 106px at 1,024px), as before the nav change. Focusing a product item opens its panel, so a keyboard user walks every panel link unless they press Escape (the picked option).
35. Browser checks: the nine sandboxed Figma embeds still render.
36. The local `~/Documents/api-reference` clone: refresh or retire it (§10).
37. Leads from the reader pass, part 1 (28 December 2026), each needing a source first: `guides/account-operations/generate-statement/index` says transaction confirmations cover SEPA Credit Transfers only, while `payments/concepts/transactions/statements` also lists International Credit Transfers; `cards/concepts/virtual/single-use-cards` says single-use cards skip 3DS "because of its limited scope", while `payments/concepts/cards/3ds` says because consent is given at creation; `guides/capital-deposits/deposit-capital` says Swan verifies every account holder "before the account is opened", while `concepts/account-holders/verification` says account holders can access their account right after creation. On 29 December 2026 the standard-account half was settled (`concepts/account-holders` now says the account stays limited until the verification ends: changelog of 29 January 2026, ONB-4100); whether a capital deposit account opens only after verification still has no source.
38. Ten files hold a raw HTML `<table>` with no `<tbody>` (found 28 December 2026): the browser adds the `<tbody>` itself, so React logs a hydration mismatch (errors 418 and 423) and renders the page again on the client. Seen in headless Chrome on `accounts/concepts/onboarding`, `payments/concepts/merchants/fnci`, and `users/reference/identity-methods/pvid`; not on `membership-permissions`, the one raw table with a `<tbody>`. Fix: wrap the header row in `<thead>` and the others in `<tbody>`, then load each page and read the console. List: `grep -rl '<table' docs --include='*.mdx'`.
39. Left by the fact pass of 29 December 2026 (the leads of the sentence-level pass are closed: 344 edits applied, the rest under "Open: waiting on a person"; log entry of that date). Ours, no PM needed: the samples of `capital-deposits/create-case-v2` and `update-company` read `companyOnboarding` and `Shareholder.onboarding`, both `@deprecated` on the live schema beside `accountHolderOnboarding` (a rewrite with badges, once Martin answers the ask on those fields); the Testing API fields of `sandbox/documents` were not checked for the deprecated `supportingDocumentPurpose` (the Testing API is not in the schema MCP); `build/pagination` Example 2 uses `before` with the first element's cursor and promises "a long list" (one run in the API Explorer settles it); the ABI code cell on `ibans/local` needs a public source (the association or Banca d'Italia); `update-company` "registered address" and the **Card name** label on `cards/guides/lifecycle/update/from-the-dashboard` were left as they are (no source read).
40. Links pass, what it left (29 December 2026; the three log entries of that date). The deep read for missing and misplaced links covers all 503 pages; nothing is left to read. Six things the pass found and left, each outside a links pass: `merchants/statuses` (line 103) says payment methods can only be updated when `Enabled` where `merchants/payment-methods` (line 48) says `Enabled` or `PendingReview`; the mandate, payment link, and SEPA Direct Debit update guides ask for a `paymentMethodId` without saying whether it is the `id` or the `methodId` of the payment method (`profiles/get-info` and the request guides each label a different one `$PAYMENT_METHOD_ID`, and the schema description does not settle it); `sandbox/merchants` (line 141) promises a simulation of "document uploads" that the linked page does not hold; `credit-transfers/international/index` says an incoming transfer is booked "immediately" where `international/incoming` says "usually on the next working day"; the country requirement pages ask for a proof of address "dated within the last 3 months" where the proof of address page allows tax notices up to 1 year; `memberships/disable` line 17 wraps a `<Term>` inside a link (two nested anchors). One external link needs a browser: Cursor's MCP documentation on `build/tools/mcp-servers` (lines 70 and 193) redirects to the Cursor docs home, and the MCP page a search returns (`cursor.com/docs/mcp`) redirected to another host when fetched, so no replacement was written. The OWASP ASVS link on `protections/secure-integration` works: it redirects to `asvs.owasp.org`, which loads as the ASVS project site (fetched 29 December 2026). Two API reference links in changelog posts 404 because the query or object is gone (`queries/account-statements`, 23 October 2025; `objects/card-merchant-payment-method`, 7 May 2026): left, the posts are history.

### After v3 ships (Racene, 8 December 2026)
- Vale stays advisory until then.
- The nine Figma embeds get replaced (all are sandboxed since 13 August 2026).
- The Dashboard-operations pass: the six seeded placeholders and the Dashboard equivalents of the read guides. Its inputs (FRONT tickets, Johanna Maria Thies's "P9: Navigate your Dashboard" Notion article, the caveats per page) are in the log, under "Open platform decisions", item 6.
- The `grid`, `lanes`, `pathway`, and `tracks` flowmaps become a text list in the `.md` mirrors (the `graph` mode is text since 28 December 2026, §9).

### Previous onboarding API retirement
No-code creation stopped on 30 September 2026; API creation, updates, and finalization run until 31 December 2026 (DOC-1858). The branch says "previous API" where live says "v1". Confirm the removal shipped before deleting anything (§10). These retire together:
- `accounts/guides/onboarding/migrate-api` (retarget its inbound entry in `redirects.js`).
- The mapping tables: the page `accounts/reference/onboarding/company-onboarding-fields-api-mapping` (also listed in the `related` of `company-onboarding-fields`, on the onboarding resources hub, and on the domain resources hub) and the section `## API mapping {#api-mapping}` on `individual-onboarding-fields`, with their partials `reference/onboarding/partials/_{company,individual}-api-mapping.mdx`.
- `guides/onboarding/partials/_deprecated-mutation-timeline.mdx` and the admonitions on its consumers: the onboarding hub, `manage-onboardings/get-info`, `manage-onboardings/finalize`, `company/update`, `individual/update`, both create `using-the-api` guides, and the preview index.
- The `docs/preview/new-onboarding/` tree, `legacy-onboarding/` included: listed in `previewSidebar` (`sidebars.js`), so that block goes with it; crawlable through the md-mirror and the sitemap (§11).

### Settled: never flag, ask, or revert again
**Site-wide**
- **"Resources"** is the third content type (user, 14 December 2026). Never renamed: the `reference/` folders and routes (pick 1a), the `Ref` key, `ia-type-ref`, `type-ref.svg`, "API Reference" (the product), the ordinary word (reference number, for reference), the preview tree's "Legacy onboarding reference", the "References" source lists on the Open Banking AIS and PIS pages, the changelog, and the log.
- **Audience labels** are "Developers" and "Operations"; the sidebar tooltip "For Dashboard operators" is a sentence and stays (Racene, 8 December 2026).
- **Contact wording** is the Partner Support Request form, not "your Swan point of contact" (9 December 2026).
- **"Swan-hosted onboarding"** (onboarding.swan.io) and **Web Banking** (banking.swan.io) are two surfaces; "No-code Web Banking" never names the onboarding flow (Hadrien, Carla Pinna, Pierre Coumet, 5 and 6 October 2026).
- `get-started/get-help` has `rail: false` (a triage page). `data-protection` has two H2s because the rail needs one.
- **Cut on purpose, never restore:** `_direct-debit-advantages` (user, 6 October 2026); the VoP individual-account example table and the eight similarity-percentage bullets on `incoming-requests`; the cardholder fallbacks in the online cards rejection rows; the history and praise of the GraphQL "Advantages" list; the Welcome page's figures and investors (pick 06, 21 December 2026); "When you are not sure, start with the Help Center" (pick 3a, 21 December 2026).
- **Get started, second read (user's picks, 28 December 2026).** Cut on purpose, never restore: the Trust Center box on `become-a-partner`, `financial-protections`, `fraud-obligations`, `fraud-types`, `secure-integration`, and `report-vulnerability` (pick 2a: its homes are the Protections hub, `data-protection`, and the `get-help` row); the "More guides are on the way" note on `partner-operations` (pick 3a, the only fact with no home left: the list will grow); the closing tip box of `sandbox/quickstart` (pick 5a: one line to `get-help`); the sibling pointers stacked at the top of `fraud-obligations` and `fraud-types` (each stays where the text needs it, and in the rail). Differs from live on purpose: the `sandbox/quickstart` opener (pick 1a). Kept on purpose, never cut: "**All of your funds** are in one of these safeguarding accounts." on `financial-protections` (the only line that says "one of these"); "Take a look at Swan's standard contracts." on `go-live/activate` (the only line that says whose); the data model announcer on `how-swan-works` (the legend's "that element" points to it; the legend counts "per linked element", not "per user" as on live, by the user's pick 1a of 29 December 2026: each count sits on a link between two elements); the scope sentence of `respond-fraud-report` (same shape as the other support guides); and, by the user's second picks the same day (all `a`): the Trust Center box on `data-protection` (the page's only link to the policies), the three sentences over the self-service tables of `navigate-dashboard` (they say when to use each table), "Use only pre-approved redirect URIs." in both checklists of `secure-integration`, and the step 9 reminder at the top and at the step on `go-live/activate`. The `choose-integration` intro is one sentence that names and links the three options (pick 1a of that round).
- **Kept on purpose, never cut:** the `webhook-events` info box "Trigger descriptions will be updated with more detail over time" (pick 1b, 28 December 2026: it is on live and is the only line that says so); "Ask only for the fields you need" on `build/graphql` and the checklist (pick 1a, 21 December 2026); the announcer on `accounts/reference/capital-deposits#documents-list` (it carries "may be required"); the cancel rules on both `french-checks#canceling` and `sepa-direct-debit#canceling` (no shared home); the ten "This guide helps partner support teams..." openers (audience and scope); the sentences at `sandbox-users#add` and `#delete` that repeat a neighbour for deep-link readers; "Live API" in `api-explorer` (live's label). Restored on 22 December 2026 because they had no other home (user's pick 1a): what gets no transaction statement on `transactions/statements#eligible`, the hotel tip on `payment-examples#example-gas-station`, the reconciliation benefit on `authorization-and-clearing#clearing-credit`. Restored from live on 21 December 2026: "One of Swan's goals is to give you a Sandbox...".
- **Kept by the reader pass, part 1 (28 December 2026), do not raise again:** every "Key takeaways" callout on the support guides (a shape, 12 guides); the "For user-facing instructions, share ..." line near their top; the only sentence between an H1 and the first H2 (§4); any prerequisite, caution, limit, amount, date, or API value whose repeat sits on another page or carries one more detail; the "Use `X` for all new integrations" line in the deprecated-mutation callouts; the ledes rewritten on 28 December 2026.
- **Old ids left at the page top on purpose (21 December 2026):** `guide-suspend-resume#guide-suspend`, `capital-deposits/guide-dashboard#related-guides`, the two `/topics/onboarding/{company,individual}#guides`, `merchants/in-person/cards/sandbox#test-cards`, the link-list sections that are now navigation, the 11 sections that open or span their landing page, and the 6 sections cut on purpose.
- **Anchors kept as auto-slugs because something links to them:** `#swan-hosted-onboarding` on the two `preview/new-onboarding` pages, `#idempotency-key-requirements` (changelog of 21 August 2025).
- **Wording settled by the sentence-level pass (28 December 2026), never reverse:** "the API Explorer" with its article; "Partner Support Request form" with capitals; "pre-fill"; "payment service provider" in lowercase; "legal entity", never "legal person"; "cancelation" with one l; "with the `canManageCards` permission" (article first, "permission" last); a status as "with the status `Booked`", and a status or enum value in code, never bold; amounts with the symbol first and a decimal point (`€466.45`, `$500`); "for example by responding" in place of a dangling "such as responding"; "(lines 15-22)" for a line range; "Add all the information you'd like to review" as the one wording of that step; "share the mandate with Swan" for a received mandate (never "send", which reads as posting a document; "send it to Swan" stays on `manage-mandates`, where the object is a document); in the country requirement tables, a full stop on every cell item and "Identity documents of UBOs" (Spain keeps the singular of its Spanish label and of its detail cell).
- **Contractions (style guide, applied site-wide 28 December 2026):** "isn't", "aren't", "don't", "can't", "they're", and "there's" in prose, table cells, and admonition titles. Left uncontracted on purpose: the quoted mandate text on `merchants/mandates`, "You are ultimately responsible" on `compliant-billing`, "There is no grace period" on `cards/concepts/physical/statuses`, "There is no set time for a resolution" on `disputes-and-chargebacks`, and any sample or error message in code.
- **Two titles renamed (28 December 2026), routes and file names unchanged:** "License and regulatory status" (American spelling) and "Orias registration" (the regulator's own spelling), each in its five spots: frontmatter `title`, the H1, the label in `sidebars.ia.js`, the Get started pathway, and the `become-a-partner` list; the first also in `static/.well-known/skills/index.json`. On the Orias page, heading 3.3 reads "Upload supporting documents" with its anchor `#registration-3` unchanged.
- **Plain words kept on purpose (28 December 2026):** "provided by the account holder" and "provided by the company" (the sourcing term of the country requirement tables), the "Provide missing information" titles, the insurance "assistance provider", "provided that", old-id spans, support article titles, and rejection descriptions quoted from the API. Italics stay on foreign-language document names and on the status tables of `get-started/go-live/project`. Also kept (29 December 2026): "resolved" for a suspension and its reasons (`account/statuses`, `get-suspension-info`, `merchant-rejection-reasons`: nobody fixes a review); "A required mandate was never provided." on `international/outgoing` (the sentence doesn't say who gives the mandate to whom: a source first); "must provide" beside the "Provide the missing information" link on `merchants/statuses`; "The company provides this document." and "The HOA provides this document." (the sourcing term in the active voice).
- **Kept by the links pass (29 December 2026), do not raise again:** the closing line of the API export guides ("To learn how long the download link stays valid and how to share the export, refer to ..."); the "For the step-by-step process, see ..." line that closes each section of `closure/manage-closures`; the "For the X model behind what you see, review ..." line of the Dashboard guides; "Review the status machine and full status table ..." under `admin-change#statuses`; the link "Initiate a credit transfer" on `manage-closures#positive-balance`, as on live; `[communication preferences]` on the verification renewal pages opens the notifications concept on purpose; no support form link is added where a page says "Contact Swan" (the two support URLs are Racene's open item). A link's text is never a list of status values or a date range. Second part, same day: a tail pointer stays when it names something its link text would not (the Support Center on `physical/block-unblock`, "single sign-on (SSO)" on `go-live/project`, "Swan's e-money license" and "the dedicated guide for France" on the partner pages, "Developer resources" in the glossary's API entry, "identification recommendations" on the Spain page, the MOBSP line of `orias-registration`, "the full lifecycle" on `digital/cancel`); the two-target pointer of `single-use-cards` (rolling periods, hour-level aggregation); the two links of the `navigate-dashboard` lede; the chooser links of `onboarding/index` ("generate onboarding links" covers both paths); the `related` hub of the two physical card cancel guides; "Proof of address of UBOs" on the country pages stays unlinked (open item 40); "(step 1 of this page)" in `_add-member-bind.mdx` stays plain text (a same-page link in a partial adds a checker warning); no link from a guide into `docs/preview/`. Third part: "prohibited" in the `UnsupportedActivity` rows of `merchants/statuses` stays unlinked (nothing shows the partner restricted-business list is the list behind a merchant rejection); "Declare a new valid [mandate]" on `merchant-rejection-reasons` keeps its link to the mandates concept; "permanently canceled" on `disputes-and-chargebacks` stays unlinked (no one guide covers every card); the `paymentMethodId` steps stay unlinked until open item 40 is settled; "`Canceled` by you or your user" on `consent/statuses` stays unlinked (the guide is in the rail).
- **Links pass, deliberate changes (29 December 2026):** "authorization URL" in the binding error rows opens `user-access-tokens#code-construct-url` (live opens the invitation process, which never names the URL); the pointer admonition "Account statuses" on `accounts/concepts/closure` is gone and "status changes to `Closing`" carries its link; `create-case-v2` no longer promises "required-document rules" on the two onboarding fields pages, which hold none; the billing hub's rail lists account statements where it listed supporting documents. Second part, same day: the glossary entries "Account onboarding", "Capital deposit", and "Payment" open their concept page (they opened a guide hub or the product overview), and "Rolling reserve" gained its link; "Learn about" on `webhook-events` opens the onboarding and capital deposit concepts; the quickstart's validation steps open the Sandbox guides; "update the card" for a spending limit or an expiry date opens the API guide (the Dashboard guide edits the card product only); the country requirement pages list account holder verification in their rail; "Model Context Protocol documentation" replaces "specification" on `mcp-servers` (the link opens the documentation home); the `TourStop` on `webhooks` reads "Onboarding statuses". Third part: the merchant guides, the merchant Sandbox guides, the international transfer guides, the Standing Order, beneficiary, and transaction statement guides, and the two payment guides list the concept of their own subject in their rail, not the hub; the prerequisites boxes of the merchant guides link every status they name ("[Merchant profile status](...): `Enabled`"); "Payment links serve online card and SEPA Direct Debit payments. Learn how to create payment links." on `merchants/payments` reads "Create payment links for [online card] and [SEPA Direct Debit] payments." (the old line sent both to the card guide); the two pointer lines of `transactions/statuses` and of `reference/sepa` are one sentence each; "coverage details" on `disputes-and-chargebacks` opens the insurance resource, and "card package" in the same section keeps the concept. External targets replaced after a 404: the undelivered card article (now "Order your physical card"), OpenAI's connectors article (now the developer mode guide), the REGAFI deep link (now the register's home page).
- **Country requirement tables, one form per item kind (29 December 2026):** "An identity document is required if the legal representative isn't the account holder." on every Power of Attorney row (Italy says "An ID document", after its row label; Germany's "Required if the legal representative isn't the account holder." is about the whole row and stays). A full-sentence item carries its article ("The document must be ...", "The bank account must be ...", "The POA must be ...", "The Syndic ..."). A "From ..." or "Retrieved from ..." item keeps its note form and takes the article of a named register ("From the UBO Register"). Predicate items ("Must be dated within the last 3 months.") and noun-phrase items ("Official document.") stay. Left as they are: "Retrieved from CBE → Publications ..." (a path) and "From CBE Public Search ..." (a tool's name).
- **Kept or put back by the sentence-level pass (28 December 2026):** "This list isn't exhaustive." on `payments/concepts/open-banking` (asked for on DOC-1776); "it resets on the last day of February" on `cards/concepts/spending-limits` (the rule on the line before covers leap years, and dates take no ordinal); the two rejection rules of `payments/reference/international-transfers`, as on live (the rail isn't listed for the currency; on the `swift_code` rail, the destination country isn't listed for that currency); the Italy legal form "Social enterprises, and trade union organizations of workers and entrepreneurs", which follows the Italian label on its row; `canViewAccount` in lowercase on `go-live/project` (the schema's field name).

**Accounts**
- `capital-deposits/statuses` keeps its two overview h2s (`{#machines}`, `{#cascade}`): the anchors predate the shape rule.
- `add-one` and `add-multiple` share three list-embedded fragments that are not extracted (§1).
- `resend-invitation` lost `{#prerequisites}` when the bullets became an admonition (§6).
- Resource sub-hubs keep a bare title and a qualified H1, like the section hubs.
- `compliant-billing` keeps its default fee-attribution table.
- **Change administrator has no Dashboard path** (Swan Support starts it with a Forest smart action from a Zendesk ticket; partner self-service is not planned; checked in Slack and Linear, 21 August 2026). Membership guides stay flat dev guides; `close-unlimited` and `close-limited` stay flat ops guides.
- **IBAN timing:** never say an IBAN can be issued before the limitations are removed; the issuing rules are internal (Pierre Coumet, 5 October 2026). The `type-and-level` row, the `ibans/main` sentence, and "The account's main IBAN can be available before that, for example when a first transfer is required." on `concepts/account-holders/verification` (user's pick 2a, 29 December 2026) describe states and stay. The main IBAN follows account type `PaymentService`, not the payment level.
- **Belgian local IBANs:** BIC `SWNBBEB2`, bank code 603 (main) and 604 (virtual). The Belgium H4 on `ibans/local` keeps its old auto-slug as its anchor.
- **Invitation limit:** five emails per membership per calendar day, the original included; home `guides/memberships/resend-invitation`. The email-only permission cap applies at invitation time only (Natalie).
- Monthly statements use UTC +1. `denySdd` and `allowSdd` apply to the main IBAN and all virtual IBANs (ACC-1334); the `VirtualIbanEntry` variants are not documented (BANCO-123 canceled). Virtual IBANs have no suspend mutation.
- **Web Banking:** end users can't open multiple accounts there. **EEA**, not EU, and the rule applies to the account holder's address (Maxime, 1 December 2026).
- **Billing** starts at `Unlimited`; an additional account is billed at creation; the "Additional account fee" row is settled (Félix on PEX-1782; Racene, 8 December 2026); the "1 March 2023" note is retired.
- **Onboarding:** the Dashboard document upload needs the "API" collection mode and no onboarding status; `legalFormCode` is required to reach `Valid`; the five public onboarding operations carry a "reserved for Swan's no-code onboarding" note on `migrate-api`, with no guide of their own (note chosen over removal).
- **`AccountHolderDetailsRequired`** is not a `VerificationRequirementType` value: the branch links `verification-statuses#waiting-for-info` where live names it.
- **`companyInfoRegistryData`:** live's sentence "only returns the people who can legally represent the company" is not mirrored (since ONB-3821 the query returns `relatedIndividuals` empty).
- **Memberships export:** the API file is the Dashboard file (27 columns); the Dashboard sends it to the Dashboard user's email.
- **Capital deposits:** API cancelation stops at any shareholder at `CapitalTransferred` or with a booked balance that isn't zero (CAPDEP-279, the service clone, the PM), where live says "all"; `guides/capital-deposits/cancel` queries `reasonType` (ACC-2026) where live still shows `reasonCode`; `create-case` is kept, titled deprecated, last in the sidebar; "Shareholder accounts: PVID" and the Dashboard half of the IBAN sentence stand (10 December 2026); a returned capital transfer sends the case back to `WaitingForInitialRequirements`; `upload-documents` names `GenerateCapitalDepositDocumentUploadUrlSuccessPayload`, like its fence.
- **Country requirement tables:** the Mandatory column (`<Yes />`, `<No />`) matches live's asterisks, except where Maxime corrected the tables on 1 December 2026, and those corrections stay: the Belgium UBO register extract is mandatory and dated, the Belgium BCE extract is dated within 3 months, France's Kbis reads "Retrieved by Swan" beside "Statuts de la société", Spain's Empresario individual is out of the company types, Italy's self-employed rows are redone, and the sourcing rule says "national business register". The branch's active-voice rewordings stay, live's typos are not copied, no bold or emoji in cells; "Statuts de l'association" stays `<No />`.
- `account/statements` owns `## Statement statuses {#statuses}`; `ibans/virtual` owns `## Virtual IBAN statuses {#statuses}` and `## Refusing SEPA Direct Debits {#refuse-sdd}`.
- DOC-2074 removed the branch-only `mandateDocumentUrl` line from `funding/add-source` (no source); "Core isn't available for account funding" stays on `funding/sources#methods-dd`.
- The preview index's "Deprecation timeline" caution renders the shared partial, so it cannot contradict the onboarding guides (differs from live on purpose).
- **API-only on purpose:** `company/update` and `individual/update` (no Dashboard UI edits onboarding fields), and the three funding write guides (`add-source`, `initiate-request`, `cancel-source`).
- `Pending` fees can make the `Available` balance negative; home `billing/fees#fees-swan`. The closure example shows `closedAt` 30 days after `closingAt`. No legal reference is needed (PM replies of 29 September 2026, applied 16 November and 9 December 2026).
- **Diagrams:** the membership edge from `BindingUserError` to `Enabled` is one-way (DOC-882); every shareholder status can reach `CapitalDepositCanceled`, with "Swan only" edges, dotted, from `CapitalTransferred` and `CapitalFundsWiredToNotary`.
- The deprecated `create-case` guide links "capital deposit process" to `concepts/capital-deposits/process`, where live links the V2 create guide. The DOC-1946 caution on `account-holders/add-account` sits in the Prerequisites tip.
- **Fact pass (29 December 2026, sources in the log):** the closure table on `close-unlimited` reads "Closure starts", not "Account closed" (the account moves to `Closing` on that date), and its contractual evidence is signed by the legal representative; the Belgium Companies table has no CV/SC row, which stays under Cooperatives (Maxime, DOC-1879, 14 December 2026); the export emails go to the Dashboard user who runs the export; France self-employed takes PVID, or QES (Maxime, Slack, 20 and 29 July 2026); Italy takes the tessera sanitaria beside an identity document with no tax ID (Chloé Costa, Slack, 19 June 2025); samples read `purpose { name }`, never the deprecated `supportingDocumentPurpose`; the first-transfer threshold is a lifetime total received (DOC-1592).

**Cards**
- **No fraud-types resource page** in Cards or Payments: the taxonomy lives in Get started, Protections, and the schema has no fraud-type enum (11 September and 3 November 2026).
- **Contactless limits** live on `cards/concepts/physical#contactless`; the card payments hub keeps a pointer.
- **`block-unblock`** follows the merged PR #712: the correct PIN unblocks the card even when the transaction is rejected (Vinicius's test, 21 October 2026). Kept from the branch: the "Compatible payment terminals" note, the `IncorrectPinCodeAttemptsExceeded` special case, and the anchors `#unblock-atm` and `#unblock-pending` (live names them `#unblock-pin-finalize` and `#unblock-pin-pending`).
- DOC-1801's five-row scenario table stays dissolved; `#cancel-renewal` keeps the title "Stop the automatic renewal"; DOC-1798's "Partners (you)" line stays a sentence on `reference/spending-limits`; `virtual/view-info` has no `#view-prepare` (as on live); the DOC-1910 callout uses the published PR #709 wording.
- A `Suspended` physical card leaves virtual and digital cards working. Metal exists on the `Premium` package; the boat-shipping delay is gone (Vinicius; Hadrien, 12 November 2026).
- `sandbox-digital` lists its fields from Vinicius's screenshots and names `simulateManualProvisioning` and `simulateInAppProvisioningCompletion` on his word (the Testing API is not in the schema MCP).
- Card design labels were read in the Sandbox Dashboard on 10 December 2026 ("+ New card product", "Black", "Silver", "Logo size"). `configure-card-product#configure-design` does not document the feature-flagged "Create new design" steps (Vinicius, 1 December 2026).
- `printPhysicalCard` with `choosePin: true` is for the cardholder only; the error code `User_NotAllowedToChoosePhysicalCardPINError` comes from the ticket (error codes are not in the schema).
- **DOC-1880 answers (Vinicius, 11 September 2026):** `viewCardNumbersWithConsent` stays out of the docs, the Nacex row has no marker, `ToRenew` in the `renew` payload is right, and the DOC-1688 restructure is approved. Racene's six decisions of 1 September 2026 stay applied (DOC-1880 item 9).
- `configure-card-product#create` keeps "Select a card package" and "No package", from the Dashboard's interface strings; the Sandbox project's modal shows no package step (10 December 2026).
- The Unified Push Provisioning callout on `guides/digital/add` links `/changelog/5-november-2026#upcoming-breaking-changes` (Max's commit `599284c7b1`).
- `_shared/partials/_cards-overview.mdx` stays a partial with one consumer.
- **Fact pass (29 December 2026, sources in the log):** `eCommerce` is a setting of each card, never of the card product (`Card.eCommerce`, `UpdateCardInput.eCommerce`); adding a card for another member needs `canManageAccountMembership` beside `canManageCards` (schema descriptions of `addCards` and `addCardsWithGroupDelivery`); the rolling spending period is 1 month (card service); the extra 24 hours of `choosePin` count only while the cardholder has not chosen a PIN (DOC-603); Swan's own limit wins over a higher spending limit, with no API check (Mia Khoury, 29 May 2026); the Faroe Islands stay in the shipping list, named apart from the French territories (CARD-671, card service); a card can be `Renewed` while the previous card hasn't expired (DOC-1675); `digitalCards` has no `walletId` filter, so `transition-provisioning` filters on the status; the 3D preview sentence is gone from `design/standard`.

**Payments**
- **Structure:** Payments and Transactions are sibling concept categories (§2). The VoP flow steps and Custom UX tabs sit on the guide, and the hub has no path picker (§4); `incoming-requests` is a concept. The sequence number is a section of the Transactions hub (`#sequence-number`), not a leaf, and its query sits on `get-transaction-info` (user, 23 September 2026). The merchants per-method scaffold of pointer sections stays (user, 6 October 2026). Splits refused for `online-cards`, `merchants/payments`, and `merchants/mandates` (§10). `initiate-ct` keeps one section per variant. The `#dynamic-forms-order` four-step list is model content and stays on the concept.
- **VoP:** "the requesting PSP shows the result to its customer, who decides" stays, against the live leaf's wording (22 December 2026: it matches live's own diagram and hub, and CX).
- **`Deferred`** is not documented as a transaction status, although the enum has it (Vinicius, 11 September 2026; Max, pick 1a, 9 December 2026).
- **Merchant payment statuses:** `Refunded` is not a status; `PartiallyDisputed` can move to `Disputed` (Louis). In-person cards never reach `Disputed` today: chargebacks go to `Canceled` (Louis, 29 September 2026).
- **Profile review:** the callout that said a merchant profile is reviewed only after a payment method request is gone (PM answer, applied 9 December 2026). Live still says it: not mirrored.
- **Account closing:** merchant profiles go `Rejected` (`AccountClosed`), payment methods go `Disabled`; the method table has no `AccountClosed` row, against live's DOC-1926 (PAC-2303).
- **Refunds and cancels:** online card refunds have no partner route and go through Swan Support; in the rules table, "Cancel before" is not applicable for in-person cards and stays "Capture" for online cards; the online cards request payload returns `PendingReview`; checks and SDD payments cancel for the full amount only.
- **Checks:** rolling reserve of 10 days (Louis); €10,000 is the fixed initiation ceiling, apart from the per-method `paymentAmountLimit`; checks can't be refunded; "Swan's check provider".
- **Direct debit:** IDD rejections apply to Standard and B2B, returns and refunds to Standard only; a Standard received mandate is created `Enabled`; `returnTransaction` covers IDD Out Standard (BPL-2952; the schema description is narrower, DOC-2027); several received mandates per creditor and debtor, one per SCI and UMR pair; a received debit is canceled by the creditor only; "Return a direct debit" reads "Request a refund".
- **Cards:** card statuses apply to authorizations only, every other type is `Booked`; a `Pending` card transaction does not become `Rejected`; single-use cards aren't asked to approve 3DS prompts (Vinicius).
- **Transfers:** internal transfers book immediately; an outgoing international transfer is `Booked` once compliance accepts it and the account is debited; the incoming international section follows Alexandra's text of 4 December 2026 (`#incoming-intermediary-bic` kept); no "90 %" reachability figure; the pre-VoP Dutch IBAN check is gone (removed 31 October 2025).
- **Tokens:** `payment(id)` with a user access token returns only the payments that user initiated; the statement guide takes a project or a user token with `canViewAccount`.
- **Sandbox:** transfers and direct debits never reach the SEPA or SWIFT networks; incoming credit transfers skip "transaction monitoring" (the branch's term, not "scoring"); card simulations cap the amount at 10 billion.
- **Stripe Terminal:** Android pins 6.1.0 with `stripeterminal-taptopay`; iOS installs go through Swift Package Manager, and the CocoaPods tab and its anchor stay with a pointer; the debug-build note is Android only.
- **In-person cards:** `initialize` and `create-payments` ask for a user access token only, `request-method` for a project or a user token, as on live (DOC-2003). The Testing API values and those token rules come from the merged PR #753: the Testing API is not in the schema MCP. `in-person-cards#settlement` links `supportform.swan.io` (user, 6 October 2026; kept against live on 21 December 2026), and the rejection reasons stay one sentence.
- `carbonFootprint` is in micrograms. The sequence number backfill note is gone. The 140-character label advice of DOC-1843 is a clause in its step.
- **Mirrored sections (picks of 16 November 2026, "undo freely"):** Open Banking sits under Payments concepts; the administrator-change article is a sibling of the trio, not a fourth page in it. Kept as live wrote them: `CredentialRefused` among the PIS consent failures, and account status `Enabled` in the mandates guide.
- `categoryPurpose`: three schema descriptions still say "COMING SOON" while the 17 December 2026 changelog announces it.
- **Fact pass (29 December 2026, sources in the log):** the VoP date for non-Eurozone PSPs is 9 July 2027 (Article 5c(9) of the SEPA Regulation as amended by the Instant Payments Regulation; live says 9 January); the two international form queries take `accountId`, and the `get-transaction-forms` badge is live's superset on purpose (one known `explorer-badge` warning); `isMyOwnIban` is gone from every sample and badge (changelog of 9 October 2025); the €100,000 limit applies to outgoing instant transfers only (Xavier Chabin, 29 September 2025); `Transaction.Enriched` follows the transaction status webhook (Julien Mettoudi, DOC-454); on `internal-direct-debit` the debtor's account is `Opened` (an `AccountStatus` value; the mandates guide keeps `Enabled` by the pick of 16 November 2026); the debtor registers a B2B mandate with their own bank (Etienne Jouanne, 6 November 2026); online card disputes can reach `PartiallyDisputed`; the 3DS sentence follows Vinícius (Slack, 26 March 2026); a Standing Order can carry a `lastExecutionDate` (changelog of 7 May 2026); the add-mandate sample uses `$YOUR_UMR` and the button is **Copy SDD B2B form link** (screenshot).

**Users**
- Both Dashboard guides (deactivate, get info) are real steps (Racene's Sandbox test, 1 December 2026). The fourth deactivation condition ("doesn't use another Swan project") rests on Natalie's word. The Delegating SCA callout is gone (DOC-1891).
- `integrate-sca` (mobile) keeps its slug; the web guide's `status` bullet links the consent statuses page where live lists eight values, and it carries `_environments.mdx`.
- Identity tables follow DOC-2015 (EEA residence permits); empty cells stay `<No />`. The Belgium RRN footnote is in the present tense.
- `_shared/definitions/_sca.mdx` takes live's definition and keeps the branch's last sentence; `#sca` has one home, under Consent, in the glossary.
- **Fact pass (29 December 2026, sources in the log):** `FraudDetected` is deprecated for `FraudSuspicion`; a `Blocked` user can't be deactivated (IAM service, `partner-deactivate-use-case`); an identification can be simulated only for the Sandbox users linked to your own Dashboard user (IAM service, `ensure-identity-can-operate-on-sandbox-user`); `manage-identification` links support article 16421416513693, as the two concept pages do (30681783157277 sends a signed-out reader to a sign-in page).

**Developer resources**
- Checked values: default page size 50, not 20; Sandbox operation limits 1,000, 15, and 5 (DOC-808); a payment control timeout applies the configured default response.
- Fixed here, still wrong on live: the three cURL token samples; `accountMemberships` (not `accountMembership`); `CancelConsentSuccessPayload` and the `errors` field; "`user` requires an `id`" (with a project access token only); the import screenshot's alt text.
- `{#guides}` sits on the "Try it" heading of `authentication`; `user-access-tokens#code-approve` names the two SCA guides; `### Received mandates and standing orders {#events-payments}` keeps its anchor. `webhooks#overview-security` does not state the 4 February 2027 removal of `WebhookSubscription.secret`, as on live. `{#example}` (Event Simulator) and `{#next-steps}` (MCP servers) sit on the "In the product docs" heading.

**Slips on live v2 that the branch does not copy (hotfix candidates)**
- `topics/accounts/index` `Closing` row lists three conditions with "5 days" where `closure/index` lists four with 30 days; `guide-upload-documents` step 1 names the wrong payload; `guide-cancel` still queries `reasonCode`; the `companyInfoRegistryData` sentence.
- "your account holders funds" and an en dash on `protections/financial`; "Ask them to block their card" under "Ask the user to:" on `guide-respond-fraud-report`; "account(s)" on `guide-account-verification`; a doubled "Currency exchange providers" bullet; the wording slips listed in the log under 16 November 2026.
- Fixed on the branch on 12 August 2026 and missing on live since before the fork: `FundingSourceStatus.Rejected`, `AccountVerificationStatus.PendingReview`, and the supporting-document reason codes, which live conflates in one table.
- Found by the fact pass of 29 December 2026 and fixed on the branch only: `isMyOwnIban` in eight samples (removed from the API on 9 October 2025); no `accountId` on the two international form queries; a `walletId` filter on `digitalCards` that the API doesn't have; "9 January 2027" as the non-Eurozone VoP date; `$YOUR_URM` in the add-mandate sample; "Account closed in 60 days" in the closure table; `eCommerce` described as a card product setting; `__typename` in the release-date payload; account status `Enabled` on `internal-direct-debit`; `Transaction.Enriched` described as sent only outside a status update; the €100,000 instant limit given with no scope (it covers outgoing transfers only); the deprecated `supportingDocumentPurpose` in the document samples.

### Known checker noise (expected, never a reason to edit)
- `explorer-badge` warns on superset badges (§5).
- `broken-anchor` warns for anchors that live in partials imported with `{toc as ...}` (`changelog/2026/2026-10-15.mdx`, `2026-12-03.mdx`), and on `_account-admin-signup-info.mdx` (`#oauth-redirect-parameters` exists on its four consumer pages).
- The four prose links on `credit-transfers/sepa/verify-beneficiary` that open other queries on purpose.
- `deleted-page` for the eight Get started branch pages (§2).
- Nine em-dash lines in old changelog posts.
- `list-fullstop` INFO notes on fragment lists whose items run to seven words or more: the checker guesses "sentence" from the length, and the rule is that a fragment takes no full stop (§8, 28 December 2026). About 80 such notes followed the pass, 18 of them on `secure-integration`.
- `plain-words` INFO notes on "provided by the account holder" and "provided by the company" in the country requirement tables, on the "Provide missing information" titles, and on the insurance "assistance provider" (Settled, 28 December 2026).
