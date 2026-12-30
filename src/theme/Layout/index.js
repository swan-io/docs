import React from 'react';
import Layout from '@theme-original/Layout';
import { useLocation } from '@docusaurus/router';
import ThemeSwitch from '@site/src/components/ThemeSwitch';

export default function LayoutWrapper(props) {
  const location = useLocation();
  const isPreviewSection = location.pathname.includes('/preview/');

  return (
    <Layout {...props}>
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