import { asBlocks, asInline, paragraph, strong, text } from "../mdast.mjs";

// Field-requirement and support badges -> plain text, and their legends -> one
// sentence that spells the meanings out. The words mirror
// src/components/FieldRequirements/index.js so the prose matches the badge
// titles. <Req /> alone is bold; the rest are plain.
const badge = (label) => () => asInline([text(label)]);
const legend = (sentence) => () => asBlocks([paragraph([text(sentence)])]);

export default {
  Req: () => asInline([strong([text("(required)")])]),
  Opt: badge("(optional)"),
  Cnd: badge("Conditional"),
  NA: badge("Not applicable"),
  Yes: badge("Yes"),
  No: badge("No"),
  Supported: badge("Available"),
  Unsupported: badge("Not available"),
  FieldRequirementsLegend: legend(
    "Field requirements: (required) fields must be completed; conditional fields are required only in specific situations; (optional) fields aren't required and may have a default value; not applicable fields aren't used."
  ),
  SupportStatusLegend: legend('Support status: "Available" means the feature is available; "Not available" means it is not.'),
};
