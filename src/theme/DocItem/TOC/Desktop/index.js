import React from "react";
import OriginalTOCDesktop from "@theme-original/DocItem/TOC/Desktop";
import TOC from "@theme/TOC";
import { ThemeClassNames } from "@docusaurus/theme-common";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import Audience from "@site/src/components/rail/Audience";
import Counterpart from "@site/src/components/rail/Counterpart";
import Related from "@site/src/components/rail/Related";
import ContentTypeIcon from "@site/src/components/ContentTypeIcon";
import { typeChip } from "@site/src/components/rail/resolve";

// Hand-written wrapper (not swizzled — `yarn swizzle` is interactive). Renders the
// custom rail blocks around the original desktop TOC for pages that opt in. Pages
// with `rail: false`, or with no rail frontmatter at all, fall through to the
// original component bare — zero DOM difference.
// Pages whose table of contents lists the h2 headings only (the user's pick of
// 30 December 2026 for the glossary, 10B: 17 topics in place of 62 lines). The
// frontmatter contract has no key for it, so the page is named here. The
// section in view is then read from the h2 headings too: a topic stays marked
// while the reader is in its terms.
const TOPICS_ONLY = new Set(["get-started/glossary"]);

function PageTOC(props) {
  const { toc, metadata } = useDoc();
  if (!TOPICS_ONLY.has(metadata.id)) return <OriginalTOCDesktop {...props} />;
  return <TOC toc={toc} minHeadingLevel={2} maxHeadingLevel={2} className={ThemeClassNames.docs.docTocDesktop} />;
}

export default function TOCDesktopWrapper(props) {
  const { frontMatter, metadata, toc, contentTitle } = useDoc();
  const hasCustom = frontMatter.audience || frontMatter.counterpart || frontMatter.related;

  if (frontMatter.rail === false || !hasCustom) {
    return <PageTOC {...props} />;
  }

  const sourcePage = metadata.permalink || metadata.unversionedId || metadata.id;
  const hasToc = Array.isArray(toc) && toc.length > 0;
  // contentTitle keeps a heading's explicit id ("Title {#anchor}"): strip it for display.
  const pageTitle = (contentTitle || metadata.title || frontMatter.title || "").replace(/\s*\{#[\w-]+\}\s*$/, "");
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <div className="ia-rail">
      {(pageTitle || frontMatter.audience) && (
        <header className="ia-rail__head">
          {pageTitle && (
            <a href={metadata.permalink} className="ia-rail__title" onClick={scrollToTop}>
              <ContentTypeIcon type={typeChip(sourcePage)} className="ia-title-type" />
              {pageTitle}
            </a>
          )}
          <Audience value={frontMatter.audience} sourcePage={sourcePage} />
        </header>
      )}
      {hasToc ? (
        <div className="ia-rail__toc">
          <p className="ia-rail__label">On this page</p>
          <PageTOC {...props} />
        </div>
      ) : (
        <PageTOC {...props} />
      )}
      {(frontMatter.counterpart || frontMatter.related) && (
        <div className="ia-rail__group">
          <Counterpart
            route={frontMatter.counterpart}
            label={frontMatter.counterpart_label}
            sourcePage={sourcePage}
          />
          <Related routes={frontMatter.related} sourcePage={sourcePage} />
        </div>
      )}
    </div>
  );
}
