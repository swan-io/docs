import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import React, { useRef } from "react";
import DeveloperResources from "@site/src/components/Home/DeveloperResources";
import GetStarted from "@site/src/components/Home/GetStarted";
import Hero from "@site/src/components/Home/Hero";
import Products from "@site/src/components/Home/Products";
import { useConductor, useReveal } from "@site/src/components/Home/motion";
import s from "./index.module.css";

// The docs homepage (DOC-1834): a hero with search, then three sections that
// mirror the top nav. Get started is the landing pad, so this page stays
// light: it points to the sections and teaches nothing itself. Each part is a
// file of src/components/Home; what moves by itself is in its motion.js.

export default function Home() {
  const page = useRef(null);
  const body = useRef(null);
  const hint = useRef(null);
  useReveal(body);
  useConductor(page, hint);

  return (
    <Layout description="Discover the features that power Swan. Unlock your integration's full potential with Swan's comprehensive documentation.">
      <main className={s.page} ref={page}>
        <Hero hint={hint} />
        <div className={s.body} ref={body}>
          <GetStarted />
          <Products />
          <DeveloperResources />
        </div>
      </main>
      <footer className={s.foot}>
        <span>Swan documentation</span>
        <nav aria-label="Footer">
          <Link to="/get-started/glossary">Glossary</Link>
          <Link href="https://status.swan.io/">Platform status</Link>
          <Link to="/get-started/get-help">Get help</Link>
        </nav>
      </footer>
    </Layout>
  );
}
