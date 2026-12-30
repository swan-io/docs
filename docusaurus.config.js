const prism = require("prism-react-renderer");
const redirects = require("./redirects");

const url = "https://docs.swan.io";

/** @type {import('@docusaurus/types').DocusaurusConfig} */
module.exports = {
  title: "Swan Docs",
  tagline:
    "Discover the features that power Swan. Unlock your integration’s full potential with Swan’s comprehensive documentation.",
  url,
  baseUrl: "/",
  onBrokenLinks: "throw",
  favicon: "img/favicon.png",
  organizationName: "swan-io", // Usually your GitHub org/user name.
  projectName: "docs", // Usually your repo name.

  themeConfig: {
    // Dark mode (src/css/ia-dark.css). A first visit is light, whatever the
    // reader's device is set to. The switch (src/components/ThemeSwitch, in
    // the bottom-right corner) offers Light, Dark, and System; the choice is
    // kept in the reader's browser and applied before the page is drawn.
    // System is the switch's own choice, not the theme's: with
    // respectPrefersColorScheme on, the theme would follow the device on a
    // first visit too. See the "ia-theme-follow" script in headTags.
    colorMode: {
      defaultMode: "light",
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    algolia: {
      appId: "PWGO6EETLK",
      apiKey: "55d34883c659e60e4d4d625f78c01fbc",
      indexName: "swan-ioio",
      contextualSearch: true,
      searchParameters: {},
      searchPagePath: "search",
      externalUrlRegex: "api-reference\\.swan\\.io",
    },
    matomo: {
      matomoUrl: "https://swan.matomo.cloud/",
      siteId: "5",
      phpLoader: "matomo.php",
      jsLoader: "matomo.js",
    },
    navbar: {
      logo: {
        alt: "Swan",
        src: "img/logo-swan.svg",
        srcDark: "img/logo-swan-dark.svg",
        width: 152,
      },
      items: [
        // Get started: a plain link on desktop (panel: false), a section of
        // its own in the phone menu, like the products.
        { type: "custom-sectionDropdown", position: "left", label: "Get started", to: "/get-started", panel: false },
        { type: "html", position: "left", value: "<span class=\"navbar__sep\" aria-hidden=\"true\">•</span>" },
        // Accounts/Cards/Payments/Users dropdowns are auto-derived from
        // sidebars.ia.js by the ia-nav plugin (no hand-maintained items here).
        { type: "custom-sectionDropdown", position: "left", label: "Accounts", to: "/accounts" },
        { type: "custom-sectionDropdown", position: "left", label: "Cards", to: "/cards" },
        { type: "custom-sectionDropdown", position: "left", label: "Payments", to: "/payments" },
        { type: "custom-sectionDropdown", position: "left", label: "Users", to: "/users" },
        // The one surface that glides behind whichever panel is open
        // (src/components/topnav). Draws nothing until a panel opens.
        { type: "custom-navSurface", position: "left" },
        {
          // "Developer resources" dropdown (DOC-1814, DOC-1884): the chapters
          // of the Developer resources path, derived from sidebars.ia.js with
          // their one-line descriptions, plus the live tools listed here.
          type: "custom-developersDropdown",
          position: "right",
          label: "Developer resources",
          to: "/build",
          resources: [
            { label: "API Reference", icon: "apiref", href: "https://api-reference.swan.io", desc: "Full GraphQL schema" },
            { label: "API Explorer", icon: "explorer", href: "https://explorer.swan.io/", desc: "Run queries live" },
            { label: "Status", icon: "status", href: "https://status.swan.io/", desc: "Platform health and incidents" },
          ],
        },
        {
          // DOC-1814 — Changelog/Preview restored as standalone navbar buttons
          // (pulled back out of the Developer resources dropdown).
          type: "html",
          position: "right",
          value: `<div class="swan-unified-nav">
            <a class="swan-tip swan-icon-btn" href="/changelog" aria-label="Changelog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg><span class="swan-tip__label" aria-hidden="true">Changelog</span></a>
            <div class="separator"></div>
            <a class="swan-tip swan-icon-btn" href="/preview" aria-label="Preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg><span class="swan-tip__label" aria-hidden="true">Preview</span></a>
          </div>`
        },
        { type: "html", position: "right", value: `<span class="navbar__vr" aria-hidden="true"></span>` },
        { type: "search", position: "right" },
        {
          type: "html",
          position: "right",
          value: `<a class="swan-support swan-tip swan-tip--right" href="https://support.swan.io/hc/en-150" target="_blank" rel="noopener noreferrer" aria-label="Support"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/></svg><span class="swan-tip__label" aria-hidden="true">Support</span></a>`
        }
      ],
    },
    // footer: {
    //   // style: "dark",
    //   copyright: `Copyright © ${new Date().getFullYear()} Swan`,
    // },
    prism: {
      theme: prism.themes.palenight,
      // Dark mode has a theme written for the dark page (the user's pick of 30 December 2026).
      darkTheme: require("./src/prism/night"),
      // Not in the highlighter's own set. A block marked curl is read as bash (src/theme/CodeBlock).
      additionalLanguages: ["json", "bash"],
    },
    // Diagrams take the site's font, in light and dark. src/theme/Mermaid waits
    // for it before it draws: Mermaid sizes each box from its text.
    mermaid: {
      options: { fontFamily: "Inter, system-ui, sans-serif" },
    },
    metadata: [
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: `${url}/img/share.jpg` },
      { property: "og:image:width", content: `1500` },
      { property: "og:image:height", content: `777` },
      { name: "twitter:image", content: `${url}/img/share.jpg` },
    ],
  },
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
    parseFrontMatter: async (params) => {
      const result = await params.defaultParseFrontMatter(params);
      if (
        result != null &&
        result.frontMatter != null &&
        result.frontMatter.type === "release"
      ) {
        return {
          ...result,
          frontMatter: {
            ...result.frontMatter,
            slug: String(result.frontMatter.title)
              .normalize("NFKD") // split accented characters into their base characters and diacritical marks
              .replace(/[\u0300-\u036f]/g, "") // remove all the accents, which happen to be all in the \u03xx UNICODE block.
              .trim() // trim leading or trailing whitespace
              .toLowerCase() // convert to lowercase
              .replace(/[^a-z0-9 -]/g, "") // remove non-alphanumeric characters
              .replace(/\s+/g, "-") // replace spaces with hyphens
              .replace(/-+/g, "-"), // remove consecutive hyphens
          },
        };
      }
      // A page that opens on something else than its lede (DOC-1884: the
      // shortcuts band of the Developer resources hub sits between the title
      // and the lede) still takes its lede as its description. Docusaurus
      // takes the first line of text, which there is the heading of the band.
      if (
        result != null &&
        result.frontMatter != null &&
        result.frontMatter.description == null
      ) {
        const lede = /<p className="ia-lede">([\s\S]*?)<\/p>/.exec(
          result.content,
        );
        const before = lede
          ? result.content
              .slice(0, lede.index)
              .replace(/^(?:# |import |export ).*$/gm, "")
              .replace(/<[^>]*>/g, "")
              .trim()
          : "";
        if (before) {
          const description = lede[1]
            .replace(/<[^>]*>/g, "")
            .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
            .replace(/`/g, "")
            .replace(/\s+/g, " ")
            .trim();
          if (description) {
            return {
              ...result,
              frontMatter: { ...result.frontMatter, description },
            };
          }
        }
      }
      return result;
    },
  },
  themes: ["@docusaurus/theme-mermaid"],
  scripts: [],
  // Fonts. The stylesheet is linked from <head>, so it downloads at the same
  // time as the site's styles, and the two font hosts are contacted early.
  stylesheets: [
    "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Geist+Mono:wght@400;500&display=swap",
  ],
  headTags: [
    { tagName: "link", attributes: { rel: "preconnect", href: "https://fonts.googleapis.com" } },
    { tagName: "link", attributes: { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "anonymous" } },
    // The homepage entrance waits for the title's font, at most 1 s after
    // the first frame (src/pages/index.module.css reads data-ia-fonts). A font
    // that landed mid-entrance made the title 9% wider under the reader's
    // eyes. The script also asks for the font before the first layout does.
    {
      tagName: "script",
      attributes: {},
      innerHTML:
        '(function(){var d=document,h=d.documentElement,f=d.fonts,o=0;if(!f||!f.load||!window.requestAnimationFrame)return;' +
        'function done(){if(!o){o=1;h.removeAttribute("data-ia-fonts")}}' +
        'h.setAttribute("data-ia-fonts","wait");' +
        'requestAnimationFrame(function(){setTimeout(done,1000)});setTimeout(done,4000);' +
        '(function ask(n){f.load("600 1em Inter","What would you like to build?").then(function(a){' +
        'if(a.length||n>80)done();else setTimeout(function(){ask(n+1)},25)},done)})(0)})()',
    },
    // Theme: a reader who picked System in the switch (src/components/ThemeSwitch
    // keeps that pick under "ia-theme-follow") gets their device's theme. The
    // theme's own script, at the start of <body>, reads "theme" and paints it,
    // so this one writes the device's theme there first, and marks <html> so the
    // switch shows its System icon from the first paint. No pick: nothing is
    // written, and the page is light.
    {
      tagName: "script",
      attributes: {},
      innerHTML:
        '(function(){try{var s=window.localStorage;if(s.getItem("ia-theme-follow")==="system"){' +
        'document.documentElement.setAttribute("data-ia-follow","");' +
        's.setItem("theme",window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}}catch(e){}})()',
    },
  ],
  // Doc pages feel: the behaviour behind src/css/ia-feel.css (markers, glide, previews).
  // Tables: which ones fit, which hold more to one side. A code value copies on click,
  // in a table cell, a paragraph, or a list item.
  clientModules: [
    require.resolve("./src/clientModules/docsFeel.js"),
    require.resolve("./src/clientModules/tables.js"),
    require.resolve("./src/clientModules/glossary.js"),
  ],
  presets: [
    [
      "@docusaurus/preset-classic",
      {
        googleTagManager: {
          containerId: 'GTM-NWPK43X',
        },
        docs: {
          routeBasePath: "/",
          sidebarPath: require.resolve("./sidebars.js"),
          // Please change this to your repo.
          editUrl: "https://github.com/swan-io/docs/edit/main/",
          // Every table sits in a box that scrolls (src/css/ia-tables.css).
          // A long inline code value breaks at a word start (src/css/ia-inline-code.css).
          // The glossary page gets its ledger markup (src/css/ia-glossary.css); it runs
          // first, and no other page is touched.
          rehypePlugins: [require("./src/rehype/glossary"), require("./src/rehype/tableBox"), require("./src/rehype/codeBreaks")],
        },
        theme: {
          customCss: [
            require.resolve("./src/css/custom.css"),
            require.resolve("./src/css/ia-shell.css"),
            require.resolve("./src/css/ia-topnav.css"),
            require.resolve("./src/css/ia-feel.css"),
            require.resolve("./src/css/ia-inline-code.css"),
            require.resolve("./src/css/ia-tables.css"),
            require.resolve("./src/css/ia-glossary.css"),
            require.resolve("./src/css/ia-how.css"),
            require.resolve("./src/css/ia-dark.css"),
          ],
        },
      },
    ],
  ],
  plugins: [
    require.resolve("./plugins/ia-rail-meta"),
    require.resolve("./plugins/ia-glossary-terms"),
    require.resolve("./plugins/ia-nav"),
    // Homepage data: the date of the newest changelog entry (src/pages/index.js).
    require.resolve("./plugins/ia-home"),
    // Link previews on doc pages: title and first sentence per route, loaded on demand.
    require.resolve("./plugins/ia-link-previews"),
    // Layer 2: emit {URL}.md mirrors + add them to sitemap.xml. Listed after the
    // preset's sitemap so sitemap.xml exists when this plugin's postBuild runs.
    require.resolve("./plugins/md-mirror"),
    // Phase 0: emit a root /llms.txt (canonical URLs + reading order from
    // sidebars.ia.js) for LLM consumers. postBuild, like md-mirror.
    require.resolve("./plugins/llms-txt"),
    "docusaurus-plugin-matomo",
    [
      "@docusaurus/plugin-client-redirects",
      {
        redirects: redirects,
      },
    ],
    [
      "@docusaurus/plugin-content-blog",
      {
        blogTitle: "Changelog",
        postsPerPage: 10,
        // Changelog entries are short release notes shown in full — no truncation needed.
        onUntruncatedBlogPosts: "ignore",
        blogSidebarTitle: "All releases",
        blogSidebarCount: "ALL",
        id: "changelog",
        routeBasePath: "changelog",
        path: "./changelog",
        exclude: ["coming-up.mdx"], // Exclude preview folder
        rehypePlugins: [require("./src/rehype/tableBox"), require("./src/rehype/codeBreaks")],
        feedOptions: {
          type: "all",
          copyright: `Copyright © ${new Date().getFullYear()} Swan.`,
          createFeedItems: async (params) => {
            const { blogPosts, defaultCreateFeedItems, ...rest } = params;
            return defaultCreateFeedItems({
              blogPosts: blogPosts.filter((item, index) => index < 10),
              ...rest,
            });
          },
        },
      },
    ],
  ],
};
