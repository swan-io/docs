import { useEffect } from 'react';
import { useHistory, useLocation } from '@docusaurus/router';

// Old deep links (DOC-1834). A section that moved to another page during the
// migration no longer has its id on the page its old URL redirects to, so the
// link used to stop at the page top. When the URL hash names an id the page
// doesn't have, this looks the pair (page, id) up in old-anchors.json and goes
// to the section's new home.
//
// - A hash the page has is never touched, and a hash missing from the list does
//   nothing: the reader stays at the page top, as before.
// - The list is a separate chunk, fetched only when a hash misses.
// - `history.replace` keeps the Back button on the page the reader came from.
// - Headings renamed in place don't need this: they carry an `ia-old-id` marker
//   in the page itself (see ia-shell.css).
//
// old-anchors.json was built once, from the census of every live heading id
// (MIGRATION-MANIFEST.md, Appendix, 21 December 2026). Its shape: the route an
// old URL lands on, then the old id, then the new home ("/route#id", "/route"
// for a section that became a page, or "#id" on the same page). An entry can be
// added by hand; never list an id the landing page renders.
export default function OldAnchorLookup() {
  const { pathname, hash } = useLocation();
  const history = useHistory();

  useEffect(() => {
    if (!hash || hash.length < 2) return undefined;

    let id;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return undefined;
    }
    if (document.getElementById(id)) return undefined;

    let cancelled = false;
    import('./old-anchors.json')
      .then((mod) => {
        if (cancelled) return;
        const list = mod.default ?? mod;
        const page = list[pathname.replace(/\/+$/, '') || '/'];
        const home = page?.[id];
        // Re-check the page: it may have finished rendering the id meanwhile.
        if (!home || document.getElementById(id)) return;
        history.replace(home.startsWith('#') ? pathname + home : home);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [pathname, hash, history]);

  return null;
}
