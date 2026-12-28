import React from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { 
  Req, 
  Opt, 
  Cnd, 
  NA, 
  Supported, 
  Unsupported, 
  Yes, 
  No, 
  FieldRequirementsLegend,
  SupportStatusLegend
} from '@site/src/components/FieldRequirements';
import FlowMap from '@site/src/components/FlowMap';
import Term from '@site/src/components/Term';
import TableTip from '@site/src/components/TableTip';
import {
  InShort,
  DoAvoid,
  Do,
  Avoid,
  TourStops,
  TourStop,
  TypeLegend,
  ProductDoors,
  ProductDoor,
  Shortcuts,
  Shortcut,
  LearningPath,
} from '@site/src/components/Lesson';
import DataModel from '@site/src/components/DataModel';

export default {
  // Re-use the default mapping
  ...MDXComponents,
  // Swan custom components
  Req,
  Opt,
  Cnd,
  NA,
  Supported,
  Unsupported,
  Yes,
  No,
  FieldRequirementsLegend,
  SupportStatusLegend,
  Tabs,
  TabItem,
  FlowMap,
  Term,
  TableTip,
  // DOC-1884: Developer resources lesson blocks
  InShort,
  DoAvoid,
  Do,
  Avoid,
  TourStops,
  TourStop,
  TypeLegend,
  ProductDoors,
  ProductDoor,
  Shortcuts,
  Shortcut,
  LearningPath,
  // DOC-1883: the linked data model diagram of How Swan works
  DataModel,
};