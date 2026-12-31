import MDXComponents from '@theme-original/MDXComponents';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import FlowMap from '@site/src/components/FlowMap';
import Term from '@site/src/components/Term';
import TableTip from '@site/src/components/TableTip';
import DataModel from '@site/src/components/DataModel';
import * as FieldRequirements from '@site/src/components/FieldRequirements';
import * as Lesson from '@site/src/components/Lesson';
import * as blocks from '@site/src/components/blocks';
import * as HowSwanWorks from '@site/src/components/HowSwanWorks';
import * as BecomePartner from '@site/src/components/BecomePartner';
import * as CountryCoverage from '@site/src/components/CountryCoverage';
import * as RestrictedBusinesses from '@site/src/components/RestrictedBusinesses';
import * as LicenseStatus from '@site/src/components/LicenseStatus';
import * as OriasRegistration from '@site/src/components/OriasRegistration';
import * as BrandRules from '@site/src/components/BrandRules';
import * as Protections from '@site/src/components/Protections';
import * as ChooseIntegration from '@site/src/components/ChooseIntegration';
import * as Quickstart from '@site/src/components/Quickstart';
import * as YourProject from '@site/src/components/YourProject';
import * as ActivateProject from '@site/src/components/ActivateProject';
import * as RunOperations from '@site/src/components/RunOperations';
import * as NavigateDashboard from '@site/src/components/NavigateDashboard';
import * as SingleSignOn from '@site/src/components/SingleSignOn';
import * as FraudReport from '@site/src/components/FraudReport';
import * as GetHelp from '@site/src/components/GetHelp';

// What a page can write without an import. A file taken whole (`import * as`)
// registers every one of its exports under the export's own name: such a file
// exports blocks only, its helpers stay private or live in
// src/components/blocks/parts.jsx. So a new block is listed once, where it is
// written. It also needs a renderer in plugins/md-mirror/blocks/: `yarn test`
// fails while one is missing, or while two files export the same name.
export default {
  ...MDXComponents,
  Tabs,
  TabItem,
  FlowMap,
  Term,
  TableTip,
  // Badges and legends of the resource tables
  ...FieldRequirements,
  // DOC-1884: the blocks of a Developer resources lesson
  ...Lesson,
  // DOC-1883: the linked data model diagram of How Swan works
  DataModel,
  // DOC-1883: the blocks more than one page draws, then the ones of each page
  ...blocks,
  ...HowSwanWorks,
  ...BecomePartner,
  ...CountryCoverage,
  ...RestrictedBusinesses,
  ...LicenseStatus,
  ...OriasRegistration,
  ...BrandRules,
  ...Protections,
  ...ChooseIntegration,
  ...Quickstart,
  ...YourProject,
  ...ActivateProject,
  ...RunOperations,
  ...NavigateDashboard,
  ...SingleSignOn,
  ...FraudReport,
  ...GetHelp,
};
