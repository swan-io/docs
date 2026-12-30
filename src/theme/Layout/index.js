import React from 'react';
import Layout from '@theme-original/Layout';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';
import ThemeSwitch from '@site/src/components/ThemeSwitch';

export default function LayoutWrapper(props) {
  const location = useLocation();
  const isPreviewSection = location.pathname.includes('/preview/');

  return (
    <Layout {...props}>
      {/* The tab icon: the dark mark, and a light one for a browser in dark. The
          first link has the address of `favicon` in docusaurus.config.js, so it
          takes the place of the one Docusaurus writes. */}
      <Head>
        <link rel="icon" href={useBaseUrl('/img/favicon.png')} media="(prefers-color-scheme: light)" />
        <link rel="icon" href={useBaseUrl('/img/favicon-dark.png')} media="(prefers-color-scheme: dark)" />
      </Head>
      {isPreviewSection && (
        <div className="ia-preview-note">
          You are viewing early implementations that may change before release. Use them to prepare and provide feedback to our team. Check out <a href="https://swanio.notion.site/Swan-Public-Roadmap-385e4b2e91b3409786a6c8e885654a22" target="_blank" rel="noopener noreferrer">Swan's public roadmap</a> to see what else is in the works.
        </div>
      )}
      {props.children}
      <ThemeSwitch />
    </Layout>
  );
}