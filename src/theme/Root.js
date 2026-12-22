import React from 'react';
import SidebarAutoScroll from '../components/SidebarAutoScroll';
import MermaidAnchorFix from '../components/MermaidAnchorFix';
import TabAnchorFix from '../components/TabAnchorFix';
import OldAnchorLookup from '../components/OldAnchorLookup';

export default function Root({ children }) {
  return (
    <>
      {children}
      <SidebarAutoScroll />
      <MermaidAnchorFix />
      <TabAnchorFix />
      <OldAnchorLookup />
    </>
  );
}