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
import {
  Parties,
  Party,
  UserConsent,
  Surfaces,
  SurfaceGroup,
  Surface,
  Environments,
  Environment,
  NextDoors,
  NextDoor,
  NextLink,
} from '@site/src/components/HowSwanWorks';
import {
  QuestionCards,
  QuestionCard,
  PartnerModel,
  ModelParty,
  Contract,
  Rates,
  Rate,
  Commitments,
  Commitment,
  Operations,
  Operation,
  CountryStep,
  CountryOption,
} from '@site/src/components/BecomePartner';
import {
  CoverageMap,
  FeatureLines,
  FeatureLine,
  CoverageTable,
  Available,
  Eligible,
  Ineligible,
  AddressExample,
  AddressLine,
} from '@site/src/components/CountryCoverage';
import {
  ReadingNotes,
  NoteCards,
  Note,
  RestrictedActivities,
  ActivityGroup,
  ActivityCategory,
} from '@site/src/components/RestrictedBusinesses';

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
  // DOC-1883: the blocks of How Swan works
  Parties,
  Party,
  UserConsent,
  Surfaces,
  SurfaceGroup,
  Surface,
  Environments,
  Environment,
  NextDoors,
  NextDoor,
  NextLink,
  // DOC-1883: the blocks of Become a partner
  QuestionCards,
  QuestionCard,
  PartnerModel,
  ModelParty,
  Contract,
  Rates,
  Rate,
  Commitments,
  Commitment,
  Operations,
  Operation,
  CountryStep,
  CountryOption,
  // DOC-1883: the blocks of Country coverage
  CoverageMap,
  FeatureLines,
  FeatureLine,
  CoverageTable,
  Available,
  Eligible,
  Ineligible,
  AddressExample,
  AddressLine,
  // DOC-1883: the blocks of Restricted businesses
  ReadingNotes,
  NoteCards,
  Note,
  RestrictedActivities,
  ActivityGroup,
  ActivityCategory,
};