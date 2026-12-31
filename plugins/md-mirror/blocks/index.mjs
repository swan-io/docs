// The render table of the mirror: what each component a page can write becomes
// in Markdown. One file per component folder of src/components, named like it,
// each a table { Name: (node, kit) => ({ inline, blocks }) }; ./shapes.mjs holds
// the renderers they share and ./theme.mjs the components that are not blocks.
// A new block gets its renderer in the file of its folder: ../blocks.test.mjs
// fails while a block registered in src/theme/MDXComponents.js has none.
import theme from "./theme.mjs";
import FieldRequirements from "./FieldRequirements.mjs";
import Lesson from "./Lesson.mjs";
import DataModel from "./DataModel.mjs";
import blocks from "./blocks.mjs";
import HowSwanWorks from "./HowSwanWorks.mjs";
import BecomePartner from "./BecomePartner.mjs";
import CountryCoverage from "./CountryCoverage.mjs";
import RestrictedBusinesses from "./RestrictedBusinesses.mjs";
import LicenseStatus from "./LicenseStatus.mjs";
import OriasRegistration from "./OriasRegistration.mjs";
import BrandRules from "./BrandRules.mjs";
import Protections from "./Protections.mjs";
import ChooseIntegration from "./ChooseIntegration.mjs";
import Quickstart from "./Quickstart.mjs";
import YourProject from "./YourProject.mjs";
import ActivateProject from "./ActivateProject.mjs";
import RunOperations from "./RunOperations.mjs";
import NavigateDashboard from "./NavigateDashboard.mjs";
import SingleSignOn from "./SingleSignOn.mjs";
import FraudReport from "./FraudReport.mjs";
import GetHelp from "./GetHelp.mjs";

export const TABLES = { theme, FieldRequirements, Lesson, DataModel, blocks, HowSwanWorks, BecomePartner, CountryCoverage, RestrictedBusinesses, LicenseStatus, OriasRegistration, BrandRules, Protections, ChooseIntegration, Quickstart, YourProject, ActivateProject, RunOperations, NavigateDashboard, SingleSignOn, FraudReport, GetHelp };

// One flat table, with no inherited key ("constructor" is not a block). A name
// in two files would let the last one win without a word: refuse it.
export const BLOCKS = Object.create(null);
for (const [file, table] of Object.entries(TABLES)) {
  for (const [name, renderer] of Object.entries(table)) {
    if (BLOCKS[name]) throw new Error(`[md-mirror] <${name}> has two renderers; the second is in blocks/${file}.mjs`);
    BLOCKS[name] = renderer;
  }
}
