/**
 * DOC-1814 — IA shell sidebars (presentation fork, no content).
 * Additive: merge into sidebars.js without touching the existing four exports.
 */
const { annotate } = require("./ia-sidebar-index-targets");
const { annotateAudience } = require("./ia-sidebar-audience");

const cat = (label, items, opts = {}) => ({
  type: "category",
  label,
  collapsible: opts.collapsible ?? true,
  collapsed: opts.collapsed ?? true,
  ...(opts.link ? { link: { type: "doc", id: opts.link } } : {}),
  ...(opts.className ? { className: opts.className } : {}),
  ...(opts.desc ? { customProps: { iaDesc: opts.desc } } : {}),
  items,
});
const top = (label, items, link, className, desc) =>
  cat(label, items, { collapsible: true, collapsed: false, link, className, desc });
const doc = (id, label) => ({ type: "doc", id, label });
// External sidebar link with an inline icon (html item — Docusaurus link items
// can't carry icons). Icon paths mirror the cards on the Resources page.
const svgIcon = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const extLink = (label, href, iconInner) => ({
  type: "html",
  className: "menu-ext-link",
  value: `<a class="menu__link menu-ext-link__a" href="${href}" target="_blank" rel="noopener noreferrer">${svgIcon(iconInner)}<span>${label}</span><svg class="menu-ext-link__ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7" /><path d="M7 7h10v10" /></svg></a>`,
});

// DOC-1834 — annotate() stamps customProps.iaIndexTarget on categories without
// a link, so clicking one in the sidebar also lands the reader on the index
// that carries its context (see ia-sidebar-index-targets.js).
// annotateAudience() stamps ia-aud-* classNames on single-audience nodes,
// rendered as icon pills by ia-shell.css (see ia-sidebar-audience.js).
module.exports = annotateAudience(annotate({
  getStartedSidebar: [
    doc("get-started/index", "Get started overview"),
    top("Become a partner", [
      doc("get-started/become-a-partner/country-coverage", "Country coverage"),
      doc("get-started/become-a-partner/restricted-businesses", "Restricted businesses"),
      doc("get-started/become-a-partner/licence-regulatory-status", "Licence and regulatory status"),
      doc("get-started/become-a-partner/orias-registration", "ORIAS registration"),
      doc("get-started/become-a-partner/rates-billing", "Rates and billing"),
      doc("get-started/become-a-partner/brand-communication", "Brand and communication rules"),
      cat("Protections", [
        doc("get-started/become-a-partner/protections/data-protection", "Data protection (GDPR)"),
        doc("get-started/become-a-partner/protections/financial-protections", "Financial protections"),
        doc("get-started/become-a-partner/protections/fraud-obligations", "Fraud obligations"),
        doc("get-started/become-a-partner/protections/secure-integration", "Secure your integration"),
      ], { link: "get-started/become-a-partner/protections/index" }),
    ], "get-started/become-a-partner/index"),
    top("Set up Swan", [
      doc("get-started/set-up-swan/choose-integration", "Choose your integration"),
      doc("get-started/set-up-swan/quickstart", "Quickstart"),
      doc("get-started/set-up-swan/step-by-step", "Step-by-step"),
      doc("get-started/set-up-swan/connect-mobile", "Connect mobile"),
      doc("get-started/set-up-swan/create-project", "Create your project"),
      doc("get-started/set-up-swan/sso", "Single sign-on (SSO)"),
      doc("get-started/set-up-swan/swan-access", "Swan access"),
      doc("get-started/set-up-swan/data-model", "Data model"),
      doc("get-started/set-up-swan/glossary", "Glossary"),
    ]),
    top("Integration by segment", [
      doc("get-started/integration-by-segment/accounting-platforms", "Accounting platforms"),
      doc("get-started/integration-by-segment/expense-management", "Expense management"),
      doc("get-started/integration-by-segment/meal-cards", "Meal cards"),
    ]),
    top("Partner operations", [
      doc("get-started/partner-operations/navigate-dashboard", "Navigate your Dashboard"),
      doc("get-started/partner-operations/respond-fraud-report", "Respond to a fraud report"),
    ], "get-started/partner-operations/index"),
    top("Resources and support", [
      extLink("Status", "https://status.swan.io/", '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />'),
      extLink("Trust Center", "https://trust.swan.io/", '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />'),
      extLink("Roadmap", "https://swanio.notion.site/Swan-Public-Roadmap-385e4b2e91b3409786a6c8e885654a22", '<polygon points="1 6 8 3 16 6 23 3 23 18 16 21 8 18 1 21 1 6" /><line x1="8" y1="3" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="21" />'),
      // The three support channels are folded into one page that triages the
      // reader. Native doc item (not an html link) so the page keeps the
      // sidebar and gets in-app routing; the lifebuoy marker matches the
      // external links above (see .ia-help-link in ia-shell.css).
      { type: "doc", id: "get-started/get-help", label: "Get help", className: "ia-help-link" },
    ]),
  ],

  accountsSidebar: [
    doc("accounts/index", "Accounts overview"),
    top("Concepts", [
      cat("Onboarding", [
        doc("accounts/concepts/onboarding/statuses", "Statuses"),
        doc("accounts/concepts/onboarding/notifications", "Notifications"),
      ], { link: "accounts/concepts/onboarding/index" }),
      cat("Capital deposits", [
        doc("accounts/concepts/capital-deposits/process", "Process"),
        doc("accounts/concepts/capital-deposits/shareholders", "Shareholders"),
        doc("accounts/concepts/capital-deposits/statuses", "Statuses"),
      ], { link: "accounts/concepts/capital-deposits/index" }),
      cat("Account", [
        doc("accounts/concepts/account/country", "Account country"),
        doc("accounts/concepts/account/language", "Account language"),
        doc("accounts/concepts/account/type-and-level", "Account type and level"),
        doc("accounts/concepts/account/balances", "Balances"),
        doc("accounts/concepts/account/transactions", "Transactions"),
        doc("accounts/concepts/account/statements", "Account statements"),
        doc("accounts/concepts/account/bank-details", "Bank details document"),
        doc("accounts/concepts/account/statuses", "Statuses"),
      ], { link: "accounts/concepts/account/index" }),
      cat("Account holders", [
        doc("accounts/concepts/account-holders/verification", "Verification"),
        doc("accounts/concepts/account-holders/verification-statuses", "Verification statuses"),
        doc("accounts/concepts/account-holders/first-transfer", "First transfer"),
        doc("accounts/concepts/account-holders/notifications", "Notifications"),
        doc("accounts/concepts/account-holders/verification-renewal", "Verification renewal"),
      ], { link: "accounts/concepts/account-holders/index" }),
      cat("Memberships", [
        doc("accounts/concepts/memberships/inviting", "Inviting members"),
        doc("accounts/concepts/memberships/permissions", "Permissions"),
        doc("accounts/concepts/memberships/language", "Membership language"),
        doc("accounts/concepts/memberships/statuses", "Statuses"),
        doc("accounts/concepts/memberships/admin-change", "Administrator change"),
        doc("accounts/concepts/memberships/notifications", "Notifications"),
      ], { link: "accounts/concepts/memberships/index" }),
      cat("Multiple accounts", [
        doc("accounts/concepts/multiple-accounts/requirements-and-activation", "Requirements and activation"),
        doc("accounts/concepts/multiple-accounts/shared-details-and-management", "Shared details and management"),
      ], { link: "accounts/concepts/multiple-accounts/index" }),
      cat("IBANs", [
        doc("accounts/concepts/ibans/main", "Main IBANs"),
        doc("accounts/concepts/ibans/local", "Local IBAN details"),
        doc("accounts/concepts/ibans/virtual", "Virtual IBANs"),
      ], { link: "accounts/concepts/ibans/index" }),
      cat("Billing", [
        doc("accounts/concepts/billing/fees", "Fees"),
        doc("accounts/concepts/billing/regulated-fees", "Fee billing rules"),
        doc("accounts/concepts/billing/usage-metrics", "Usage-based metrics"),
        doc("accounts/concepts/billing/invoices", "Invoices"),
      ], { link: "accounts/concepts/billing/index" }),
      cat("Closure", [
        doc("accounts/concepts/closure/processes", "Closure processes"),
        doc("accounts/concepts/closure/reason-codes", "Reason codes"),
        doc("accounts/concepts/closure/communications", "Email communications"),
      ], { link: "accounts/concepts/closure/index" }),
      cat("Documents", [
        doc("accounts/concepts/documents/statuses", "Statuses"),
        doc("accounts/concepts/documents/purposes-and-types", "Purposes and types"),
      ], { link: "accounts/concepts/documents/index" }),
      cat("Funding", [
        doc("accounts/concepts/funding/sources", "Funding sources"),
        doc("accounts/concepts/funding/payment-mandates", "Payment mandates"),
        doc("accounts/concepts/funding/account-verification", "Account verification"),
        doc("accounts/concepts/funding/status-interaction", "Interaction between statuses"),
        doc("accounts/concepts/funding/statuses", "Statuses"),
        doc("accounts/concepts/funding/rolling-reserve", "Rolling reserve"),
        doc("accounts/concepts/funding/settlement", "Settlement and cancelation"),
      ], { link: "accounts/concepts/funding/index" }),
    ], "accounts/concepts/index", "ia-type-concept"),
    top("Guides", [
      cat("Onboarding", [
        cat("Company onboarding", [
          doc("accounts/guides/onboarding/company/requirements", "Requirements and fields"),
          cat("Create a link", [
            doc("accounts/guides/onboarding/company/create/from-the-dashboard", "From the Dashboard"),
            doc("accounts/guides/onboarding/company/create/using-the-api", "Using the API"),
          ], { link: "accounts/guides/onboarding/company/create/index" }),
          doc("accounts/guides/onboarding/company/update", "Update"),
        ], { link: "accounts/guides/onboarding/company/index" }),
        cat("Individual onboarding", [
          doc("accounts/guides/onboarding/individual/requirements", "Requirements and fields"),
          cat("Create a link", [
            doc("accounts/guides/onboarding/individual/create/from-the-dashboard", "From the Dashboard"),
            doc("accounts/guides/onboarding/individual/create/using-the-api", "Using the API"),
          ], { link: "accounts/guides/onboarding/individual/create/index" }),
          doc("accounts/guides/onboarding/individual/update", "Update"),
        ], { link: "accounts/guides/onboarding/individual/index" }),
        cat("Manage onboardings", [
          doc("accounts/guides/onboarding/manage-onboardings/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/onboarding/manage-onboardings/get-info", "Get onboarding info"),
          doc("accounts/guides/onboarding/manage-onboardings/list-required-documents", "List required documents"),
          doc("accounts/guides/onboarding/manage-onboardings/finalize", "Finalize an onboarding"),
        ], { link: "accounts/guides/onboarding/manage-onboardings/index" }),
        cat("Export onboarding data", [
          doc("accounts/guides/onboarding/export/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/onboarding/export/using-the-api", "Using the API"),
        ], { link: "accounts/guides/onboarding/export/index" }),
        doc("accounts/guides/onboarding/migrate-api", "Migrate to the current API"),
      ], { link: "accounts/guides/onboarding/index" }),
      cat("Account holders", [
        doc("accounts/guides/account-holders/add-account", "Add an account"),
        cat("Get verification status", [
          doc("accounts/guides/account-holders/get-verification-status/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/account-holders/get-verification-status/using-the-api", "Using the API"),
        ], { link: "accounts/guides/account-holders/get-verification-status/index" }),
        doc("accounts/guides/account-holders/update", "Update account holder information"),
        doc("accounts/guides/account-holders/request-first-transfer", "Request a first transfer"),
        doc("accounts/guides/account-holders/verification-renewal", "Manage verification renewal"),
        doc("accounts/guides/account-holders/manage-verification", "Manage account verification"),
        cat("Export account holder data", [
          doc("accounts/guides/account-holders/export/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/account-holders/export/using-the-api", "Using the API"),
        ], { link: "accounts/guides/account-holders/export/index" }),
      ], { link: "accounts/guides/account-holders/index" }),
      cat("Capital deposits", [
        doc("accounts/guides/capital-deposits/create-case-v2", "Create a case"),
        doc("accounts/guides/capital-deposits/deposit-capital", "Manage a case"),
        doc("accounts/guides/capital-deposits/upload-documents", "Upload documents"),
        doc("accounts/guides/capital-deposits/update-company", "Update company"),
        doc("accounts/guides/capital-deposits/update-shareholder-amount", "Update shareholder amount"),
        doc("accounts/guides/capital-deposits/cancel", "Cancel a case"),
        doc("accounts/guides/capital-deposits/create-case", "Create a case (deprecated)"),
      ], { link: "accounts/guides/capital-deposits/index" }),
      cat("Memberships", [
        doc("accounts/guides/memberships/add-one", "Add one member"),
        doc("accounts/guides/memberships/add-multiple", "Add multiple members"),
        doc("accounts/guides/memberships/update", "Update member"),
        doc("accounts/guides/memberships/disable", "Disable member"),
        doc("accounts/guides/memberships/suspend", "Suspend member"),
        doc("accounts/guides/memberships/resume", "Resume member"),
        doc("accounts/guides/memberships/resend-invitation", "Send or resend invitation"),
        doc("accounts/guides/memberships/fix-binding-error", "Fix binding error"),
        doc("accounts/guides/memberships/troubleshoot-binding-errors", "Troubleshoot binding errors"),
        cat("Change administrator", [
          doc("accounts/guides/memberships/change-admin/from-support-center", "From Support Center"),
          doc("accounts/guides/memberships/change-admin/using-the-api", "Using the API"),
        ], { link: "accounts/guides/memberships/change-admin/index" }),
        doc("accounts/guides/memberships/admin-change-requests", "Handle administrator change requests"),
        cat("Export memberships", [
          doc("accounts/guides/memberships/export/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/memberships/export/using-the-api", "Using the API"),
        ], { link: "accounts/guides/memberships/export/index" }),
      ], { link: "accounts/guides/memberships/index" }),
      cat("Account operations", [
        cat("Export accounts", [
          doc("accounts/guides/account-operations/export/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/account-operations/export/using-the-api", "Using the API"),
        ], { link: "accounts/guides/account-operations/export/index" }),
        cat("Generate a statement", [
          doc("accounts/guides/account-operations/generate-statement/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/account-operations/generate-statement/using-the-api", "Using the API"),
        ], { link: "accounts/guides/account-operations/generate-statement/index" }),
        cat("Get bank details", [
          doc("accounts/guides/account-operations/bank-details/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/account-operations/bank-details/using-the-api", "Using the API"),
        ], { link: "accounts/guides/account-operations/bank-details/index" }),
        doc("accounts/guides/account-operations/create-additional-account", "Create additional accounts"),
      ], { link: "accounts/guides/account-operations/index" }),
      cat("IBANs", [
        cat("Add a virtual IBAN", [
          doc("accounts/guides/ibans/add-virtual/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/ibans/add-virtual/using-the-api", "Using the API"),
        ], { link: "accounts/guides/ibans/add-virtual/index" }),
        doc("accounts/guides/ibans/cancel-virtual", "Cancel a virtual IBAN"),
        cat("Get IBAN info", [
          doc("accounts/guides/ibans/get-info/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/ibans/get-info/using-the-api", "Using the API"),
        ], { link: "accounts/guides/ibans/get-info/index" }),
        doc("accounts/guides/ibans/validate", "Validate an IBAN"),
      ], { link: "accounts/guides/ibans/index" }),
      cat("Closure", [
        doc("accounts/guides/closure/close-unlimited", "Close an unlimited account"),
        doc("accounts/guides/closure/close-limited", "Close a limited account"),
        cat("Close via link", [
          doc("accounts/guides/closure/close-link/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/closure/close-link/using-the-api", "Using the API"),
        ], { link: "accounts/guides/closure/close-link/index" }),
        cat("Get closure information", [
          doc("accounts/guides/closure/get-closure-info/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/closure/get-closure-info/using-the-api", "Using the API"),
        ], { link: "accounts/guides/closure/get-closure-info/index" }),
        doc("accounts/guides/closure/get-suspension-info", "Get suspension information"),
        doc("accounts/guides/closure/manage-closures", "Manage account closures"),
      ], { link: "accounts/guides/closure/index" }),
      cat("Documents", [
        cat("Upload onboarding documents", [
          doc("accounts/guides/documents/upload-onboarding/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/documents/upload-onboarding/using-the-api", "Using the API"),
        ], { link: "accounts/guides/documents/upload-onboarding/index" }),
        cat("Upload transaction documents", [
          doc("accounts/guides/documents/upload-transaction/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/documents/upload-transaction/using-the-api", "Using the API"),
        ], { link: "accounts/guides/documents/upload-transaction/index" }),
        cat("Request a collection review", [
          doc("accounts/guides/documents/request-collection-review/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/documents/request-collection-review/using-the-api", "Using the API"),
        ], { link: "accounts/guides/documents/request-collection-review/index" }),
        cat("Get document info", [
          doc("accounts/guides/documents/get-info/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/documents/get-info/using-the-api", "Using the API"),
        ], { link: "accounts/guides/documents/get-info/index" }),
        doc("accounts/guides/documents/get-ids", "Get collection and document IDs"),
        cat("Delete a document", [
          doc("accounts/guides/documents/delete/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/documents/delete/using-the-api", "Using the API"),
        ], { link: "accounts/guides/documents/delete/index" }),
      ], { link: "accounts/guides/documents/index" }),
      cat("Funding", [
        doc("accounts/guides/funding/add-source", "Add a funding source"),
        doc("accounts/guides/funding/initiate-request", "Initiate a funding request"),
        doc("accounts/guides/funding/cancel-source", "Cancel a funding source"),
        cat("Get funding info", [
          doc("accounts/guides/funding/get-info/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/funding/get-info/source-info", "Source info"),
          doc("accounts/guides/funding/get-info/source-list", "Source list"),
          doc("accounts/guides/funding/get-info/release-date", "Release date"),
        ], { link: "accounts/guides/funding/get-info/index" }),
      ], { link: "accounts/guides/funding/index" }),
      cat("Billing", [
        cat("Get billing details", [
          doc("accounts/guides/billing/get-details/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/billing/get-details/using-the-api", "Using the API"),
        ], { link: "accounts/guides/billing/get-details/index" }),
        cat("Get billing list", [
          doc("accounts/guides/billing/get-list/from-the-dashboard", "From the Dashboard"),
          doc("accounts/guides/billing/get-list/using-the-api", "Using the API"),
        ], { link: "accounts/guides/billing/get-list/index" }),
        doc("accounts/guides/billing/compliant-billing", "Compliant billing"),
      ], { link: "accounts/guides/billing/index" }),
      cat("Sandbox", [
        doc("accounts/guides/sandbox/account-holders", "Sandbox: account holders"),
        doc("accounts/guides/sandbox/billing", "Sandbox: billing"),
        doc("accounts/guides/sandbox/documents", "Sandbox: documents"),
        doc("accounts/guides/sandbox/funding", "Sandbox: funding"),
      ], { link: "accounts/guides/sandbox/index" }),
    ], "accounts/guides/index", "ia-type-guide"),
    top("Resources", [
      cat("Onboarding", [
        cat("Country requirements", [
          doc("accounts/reference/onboarding/country-requirements/france", "🇫🇷 France"),
          doc("accounts/reference/onboarding/country-requirements/belgium", "🇧🇪 Belgium"),
          doc("accounts/reference/onboarding/country-requirements/netherlands", "🇳🇱 Netherlands"),
          doc("accounts/reference/onboarding/country-requirements/germany", "🇩🇪 Germany"),
          doc("accounts/reference/onboarding/country-requirements/italy", "🇮🇹 Italy"),
          doc("accounts/reference/onboarding/country-requirements/spain", "🇪🇸 Spain"),
        ], { link: "accounts/reference/onboarding/country-requirements/index" }),
        doc("accounts/reference/onboarding/company-onboarding-fields", "Company onboarding fields"),
        doc("accounts/reference/onboarding/company-onboarding-fields-api-mapping", "Company onboarding API mapping"),
        doc("accounts/reference/onboarding/individual-onboarding-fields", "Individual onboarding fields"),
        doc("accounts/reference/onboarding/proof-of-address", "Proof of address"),
      ], { link: "accounts/reference/onboarding/index" }),
      doc("accounts/reference/capital-deposits/index", "Capital deposits"),
      cat("Memberships", [
        doc("accounts/reference/memberships/membership-permissions", "Membership permissions"),
        doc("accounts/reference/memberships/membership-fields", "Membership fields"),
      ], { link: "accounts/reference/memberships/index" }),
      doc("accounts/reference/accounts/multiple-accounts-requirements", "Multiple-accounts requirements"),
    ], "accounts/reference/index", "ia-type-ref"),
  ],

  cardsSidebar: [
    doc("cards/index", "Cards overview"),
    top("Concepts", [
      doc("cards/concepts/card-formats", "Card formats"),
      cat("Virtual cards", [
        doc("cards/concepts/virtual/single-use-cards", "Single-use cards"),
        doc("cards/concepts/virtual/statuses", "Statuses"),
      ], { link: "cards/concepts/virtual/index" }),
      cat("Physical cards", [
        doc("cards/concepts/physical/name-printing", "Name printing"),
        doc("cards/concepts/physical/pin", "PIN"),
        doc("cards/concepts/physical/delivery-and-shipping", "Delivery and shipping"),
        doc("cards/concepts/physical/maestro-fallback", "Maestro fallback"),
        doc("cards/concepts/physical/renewal", "Renewal"),
        doc("cards/concepts/physical/statuses", "Statuses"),
      ], { link: "cards/concepts/physical/index" }),
      cat("Digital cards", [
        doc("cards/concepts/digital/statuses", "Statuses"),
      ], { link: "cards/concepts/digital/index" }),
      doc("cards/concepts/card-products", "Card products"),
      doc("cards/concepts/card-packages", "Card packages"),
      doc("cards/concepts/design", "Card design"),
      doc("cards/concepts/spending-limits", "Spending limits"),
    ], "cards/concepts/index", "ia-type-concept"),
    top("Guides", [
      cat("Lifecycle", [
        cat("Update card settings", [
          doc("cards/guides/lifecycle/update/from-the-dashboard", "From the Dashboard"),
          doc("cards/guides/lifecycle/update/using-the-api", "Using the API"),
        ], { link: "cards/guides/lifecycle/update/index" }),
        cat("Export card data", [
          doc("cards/guides/lifecycle/export/from-the-dashboard", "From the Dashboard"),
          doc("cards/guides/lifecycle/export/using-the-api", "Using the API"),
        ], { link: "cards/guides/lifecycle/export/index" }),
      ], { link: "cards/guides/lifecycle/index" }),
      cat("Products", [
        doc("cards/guides/products/configure-card-product", "Configure a card product"),
        doc("cards/guides/products/get-card-package-tier", "Get card package tier"),
      ], { link: "cards/guides/products/index" }),
      cat("Design", [
        doc("cards/guides/design/standard", "Standard design"),
        doc("cards/guides/design/custom", "Custom design"),
      ], { link: "cards/guides/design/index" }),
      cat("Virtual", [
        doc("cards/guides/virtual/add", "Add a virtual card"),
        doc("cards/guides/virtual/view-info", "View card info"),
        cat("Cancel a virtual card", [
          doc("cards/guides/virtual/cancel/from-the-dashboard", "From the Dashboard"),
          doc("cards/guides/virtual/cancel/using-the-api", "Using the API"),
        ], { link: "cards/guides/virtual/cancel/index" }),
      ], { link: "cards/guides/virtual/index" }),
      cat("Physical", [
        doc("cards/guides/physical/print", "Print a card"),
        doc("cards/guides/physical/activate", "Activate a card"),
        doc("cards/guides/physical/view-info", "View card info"),
        doc("cards/guides/physical/block-unblock", "Block or unblock a card"),
        doc("cards/guides/physical/renew", "Renew a card"),
        cat("Cancel a card", [
          doc("cards/guides/physical/cancel/from-the-dashboard", "From the Dashboard"),
          doc("cards/guides/physical/cancel/using-the-api", "Using the API"),
        ], { link: "cards/guides/physical/cancel/index" }),
      ], { link: "cards/guides/physical/index" }),
      cat("Digital", [
        doc("cards/guides/digital/add", "Add to a wallet"),
        doc("cards/guides/digital/transition-provisioning", "Transition to in-app provisioning"),
        doc("cards/guides/digital/get-info", "Get digital card information"),
        doc("cards/guides/digital/cancel", "Cancel a digital card"),
      ], { link: "cards/guides/digital/index" }),
      cat("Sandbox", [
        doc("cards/guides/sandbox-physical", "Sandbox: physical cards"),
        doc("cards/guides/sandbox-digital", "Sandbox: digital cards"),
      ]),
    ], "cards/guides/index", "ia-type-guide"),
    top("Resources", [
      doc("cards/reference/spending-limits", "Spending limits"),
      doc("cards/reference/card-settings", "Card settings"),
      doc("cards/reference/shipping-and-delivery", "Shipping and delivery"),
      doc("cards/reference/insurance-and-claims", "Insurance and claims"),
    ], "cards/reference/index", "ia-type-ref"),
  ],

  paymentsSidebar: [
    doc("payments/index", "Payments overview"),
    top("Concepts", [
      cat("Payments", [
        doc("payments/concepts/payments/statuses", "Statuses"),
      ], { link: "payments/concepts/payments/index" }),
      cat("Transactions", [
        doc("payments/concepts/transactions/statements", "Transaction statements"),
        doc("payments/concepts/transactions/statuses", "Statuses"),
      ], { link: "payments/concepts/transactions/index" }),
      cat("Credit transfers", [
        doc("payments/concepts/credit-transfers/beneficiaries", "Beneficiaries"),
        doc("payments/concepts/credit-transfers/label-and-reference", "Label and reference"),
        cat("SEPA Credit Transfers", [
          doc("payments/concepts/credit-transfers/sepa/instant", "Instant transfers"),
          doc("payments/concepts/credit-transfers/sepa/standing-orders", "Standing Orders"),
          doc("payments/concepts/credit-transfers/sepa/r-transactions", "R-transactions"),
        ], { link: "payments/concepts/credit-transfers/sepa/index" }),
        cat("International Credit Transfers", [
          doc("payments/concepts/credit-transfers/international/outgoing", "Outgoing transfers"),
          doc("payments/concepts/credit-transfers/international/incoming", "Incoming transfers"),
        ], { link: "payments/concepts/credit-transfers/international/index" }),
        doc("payments/concepts/credit-transfers/statuses", "Statuses"),
      ], { link: "payments/concepts/credit-transfers/index" }),
      cat("Verification of Payee (VoP)", [
        doc("payments/concepts/verification-of-payee/integration-options", "Integration options"),
        doc("payments/concepts/verification-of-payee/bulk-transfers", "Bulk credit transfers"),
        doc("payments/concepts/verification-of-payee/incoming-requests", "Incoming VoP requests"),
      ], { link: "payments/concepts/verification-of-payee/index" }),
      cat("Direct debit", [
        doc("payments/concepts/direct-debit/received-mandates", "Received payment mandates"),
        doc("payments/concepts/direct-debit/received-instructions", "Received instructions"),
        doc("payments/concepts/direct-debit/r-transactions", "R-transactions"),
        doc("payments/concepts/direct-debit/statuses", "Statuses"),
      ], { link: "payments/concepts/direct-debit/index" }),
      cat("Card payments", [
        doc("payments/concepts/cards/authorization-and-clearing", "Authorization and clearing"),
        doc("payments/concepts/cards/payment-examples", "Card payment examples"),
        doc("payments/concepts/cards/3ds", "3-D Secure (3DS)"),
        doc("payments/concepts/cards/enriched-info", "Enriched transaction information"),
        doc("payments/concepts/cards/statuses", "Statuses"),
      ], { link: "payments/concepts/cards/index" }),
      cat("Merchants", [
        doc("payments/concepts/merchants/profiles", "Merchant profiles"),
        doc("payments/concepts/merchants/payment-methods", "Payment methods"),
        doc("payments/concepts/merchants/payments", "Merchant payments"),
        doc("payments/concepts/merchants/mandates", "Payment mandates"),
        doc("payments/concepts/merchants/online-cards", "Online cards"),
        doc("payments/concepts/merchants/in-person-cards", "In-person cards"),
        doc("payments/concepts/merchants/sepa-direct-debit", "SEPA Direct Debit"),
        doc("payments/concepts/merchants/internal-direct-debit", "Internal Direct Debit"),
        doc("payments/concepts/merchants/french-checks", "French checks"),
        doc("payments/concepts/merchants/fnci", "French check verification (FNCI)"),
        doc("payments/concepts/merchants/statuses", "Statuses"),
      ], { link: "payments/concepts/merchants/index" }),
      cat("Open Banking", [
        doc("payments/concepts/open-banking/ais", "Account Information Service (AIS)"),
        doc("payments/concepts/open-banking/pis", "Payment Initiation Service (PIS)"),
      ], { link: "payments/concepts/open-banking/index" }),
    ], "payments/concepts/index", "ia-type-concept"),
    top("Guides", [
      cat("Credit transfers", [
        cat("SEPA", [
          doc("payments/guides/credit-transfers/sepa/add-beneficiary", "Add a beneficiary"),
          doc("payments/guides/credit-transfers/sepa/verify-beneficiary", "Verify a beneficiary (VoP)"),
          doc("payments/guides/credit-transfers/sepa/initiate-ct", "Initiate a credit transfer"),
          doc("payments/guides/credit-transfers/sepa/cancel-ct", "Cancel a credit transfer"),
          doc("payments/guides/credit-transfers/sepa/refund-ct", "Refund a credit transfer"),
          doc("payments/guides/credit-transfers/sepa/schedule-so", "Schedule a Standing Order"),
          doc("payments/guides/credit-transfers/sepa/cancel-so", "Cancel a Standing Order"),
          doc("payments/guides/credit-transfers/sepa/update-vop-settings", "Update VoP settings for bulk transfers"),
        ]),
        cat("International", [
          doc("payments/guides/credit-transfers/international/quote", "Get a quote"),
          doc("payments/guides/credit-transfers/international/get-beneficiary-forms", "Get beneficiary information"),
          doc("payments/guides/credit-transfers/international/get-transaction-forms", "Get transaction details"),
          doc("payments/guides/credit-transfers/international/add-beneficiary", "Add a beneficiary"),
          doc("payments/guides/credit-transfers/international/initiate", "Initiate a transfer"),
          doc("payments/guides/credit-transfers/international/get-info", "Get transfer info"),
        ]),
        doc("payments/guides/credit-transfers/troubleshoot-transfers", "Troubleshoot transfers"),
      ], { link: "payments/guides/credit-transfers/index" }),
      cat("Direct debit", [
        doc("payments/guides/direct-debit/add-mandate", "Add a mandate"),
        doc("payments/guides/direct-debit/enable-mandate", "Enable a mandate"),
        doc("payments/guides/direct-debit/suspend-mandate", "Suspend a mandate"),
        doc("payments/guides/direct-debit/update-mandate", "Update a mandate"),
        doc("payments/guides/direct-debit/return", "Request a refund"),
        doc("payments/guides/direct-debit/manage-mandates", "Manage mandates"),
      ], { link: "payments/guides/direct-debit/index" }),
      cat("Payment cards", [
        doc("payments/guides/cards/get-list", "Get card payments"),
        doc("payments/guides/cards/get-enriched-info", "Get enriched info"),
        doc("payments/guides/cards/troubleshoot-declined-payments", "Troubleshoot declined payments"),
        doc("payments/guides/cards/disputes-and-chargebacks", "Disputes and chargebacks"),
      ]),
      cat("Payment operations", [
        doc("payments/guides/payment-operations/from-the-dashboard", "From the Dashboard"),
        doc("payments/guides/payment-operations/get-payment-id", "Get a payment ID"),
        doc("payments/guides/payment-operations/get-payment-info", "Get payment info"),
        doc("payments/guides/payment-operations/get-transaction-id", "Get a transaction ID"),
        doc("payments/guides/payment-operations/get-transaction-info", "Get transaction info"),
        doc("payments/guides/payment-operations/get-transaction-list", "Get a list of transactions"),
        cat("Generate a transaction statement", [
          doc("payments/guides/payment-operations/generate-transaction-statement/from-the-dashboard", "From the Dashboard"),
          doc("payments/guides/payment-operations/generate-transaction-statement/using-the-api", "Using the API"),
        ], { link: "payments/guides/payment-operations/generate-transaction-statement/index" }),
        cat("Export transaction data", [
          doc("payments/guides/payment-operations/export/from-the-dashboard", "From the Dashboard"),
          doc("payments/guides/payment-operations/export/using-the-api", "Using the API"),
        ], { link: "payments/guides/payment-operations/export/index" }),
      ], { link: "payments/guides/payment-operations/index" }),
      cat("Merchants", [
        doc("payments/guides/merchants/onboarding-overview", "Onboarding overview"),
        cat("Profiles", [
          doc("payments/guides/merchants/profiles/request", "Request a profile"),
          doc("payments/guides/merchants/profiles/get-info", "Get profile info"),
          doc("payments/guides/merchants/profiles/update", "Update a profile"),
        ]),
        doc("payments/guides/merchants/missing-information", "Missing information"),
        cat("Accepting online payments", [
          cat("Cards", [
            doc("payments/guides/merchants/online/cards/accept", "Accept card payments"),
            doc("payments/guides/merchants/online/cards/request", "Request payment methods"),
            doc("payments/guides/merchants/online/cards/create-link", "Create a payment link"),
          ], { link: "payments/guides/merchants/online/cards/index" }),
          cat("SEPA Direct Debit", [
            doc("payments/guides/merchants/online/sdd/accept", "Accept SEPA Direct Debit"),
            doc("payments/guides/merchants/online/sdd/request", "Request payment methods"),
            doc("payments/guides/merchants/online/sdd/declare", "Declare a mandate"),
            doc("payments/guides/merchants/online/sdd/get-mandate", "Get a mandate"),
            doc("payments/guides/merchants/online/sdd/initiate", "Initiate a payment"),
            doc("payments/guides/merchants/online/sdd/update", "Update payment methods"),
            doc("payments/guides/merchants/online/sdd/create-link", "Create a payment link"),
          ], { link: "payments/guides/merchants/online/sdd/index" }),
          cat("Internal Direct Debit", [
            doc("payments/guides/merchants/online/idd/accept", "Accept Internal Direct Debit"),
            doc("payments/guides/merchants/online/idd/request", "Request payment methods"),
            doc("payments/guides/merchants/online/idd/declare", "Declare a mandate"),
            doc("payments/guides/merchants/online/idd/initiate", "Initiate a payment"),
            doc("payments/guides/merchants/online/idd/refund", "Refund a payment"),
          ], { link: "payments/guides/merchants/online/idd/index" }),
        ], { link: "payments/guides/merchants/online/index" }),
        cat("Accepting in-person payments", [
          cat("Cards", [
            doc("payments/guides/merchants/in-person/cards/accept", "Accept payments"),
            doc("payments/guides/merchants/in-person/cards/setup", "Set up"),
            doc("payments/guides/merchants/in-person/cards/request-method", "Request payment methods"),
            doc("payments/guides/merchants/in-person/cards/initialize", "Initialize the terminal"),
            doc("payments/guides/merchants/in-person/cards/create-payments", "Create payments"),
            doc("payments/guides/merchants/in-person/cards/get-receipt-details", "Get receipt details"),
            doc("payments/guides/merchants/in-person/cards/stripe-sdk-errors", "Stripe SDK errors"),
          ], { link: "payments/guides/merchants/in-person/cards/index" }),
          cat("French checks", [
            doc("payments/guides/merchants/in-person/checks/accept", "Accept checks"),
            doc("payments/guides/merchants/in-person/checks/request", "Request payment methods"),
            doc("payments/guides/merchants/in-person/checks/initiate", "Initiate a payment"),
          ], { link: "payments/guides/merchants/in-person/checks/index" }),
        ], { link: "payments/guides/merchants/in-person/index" }),
      ], { link: "payments/guides/merchants/index" }),
      cat("Sandbox", [
        doc("payments/guides/sandbox/sepa", "Sandbox: SEPA Credit Transfers"),
        doc("payments/guides/sandbox/international", "Sandbox: International Credit Transfers"),
        doc("payments/guides/sandbox/direct-debit", "Sandbox: SEPA Direct Debit"),
        doc("payments/guides/sandbox/cards", "Sandbox: card payments"),
        doc("payments/guides/sandbox/merchants", "Sandbox: merchants"),
        doc("payments/guides/sandbox/merchant-online-cards", "Sandbox: merchant online cards"),
        doc("payments/guides/sandbox/merchant-sdd", "Sandbox: merchant SEPA Direct Debit"),
        doc("payments/guides/sandbox/merchant-idd", "Sandbox: merchant Internal Direct Debit"),
        doc("payments/guides/sandbox/merchant-in-person-cards", "Sandbox: merchant in-person cards"),
        doc("payments/guides/sandbox/merchant-checks", "Sandbox: merchant French checks"),
      ], { link: "payments/guides/sandbox/index" }),
    ], "payments/guides/index", "ia-type-guide"),
    top("Resources", [
      doc("payments/reference/sepa", "SEPA countries and availability"),
      doc("payments/reference/international-transfers", "International transfer countries and rails"),
      doc("payments/reference/card-payment-countries", "Card payment countries"),
      doc("payments/reference/category-purpose-codes", "Category purpose codes"),
      doc("payments/reference/card-rejection-reasons", "Card rejection reasons"),
      doc("payments/reference/merchant-rejection-reasons", "Merchant rejection and return reasons"),
      doc("payments/reference/schemes", "Scheme tables"),
    ], "payments/reference/index", "ia-type-ref"),
  ],

  usersSidebar: [
    doc("users/index", "Users overview"),
    top("Concepts", [
      cat("The user", [
        doc("users/concepts/user/sign-up", "Signing up"),
        doc("users/concepts/user/login", "Logging in"),
        doc("users/concepts/user/deactivation", "Deactivation"),
        doc("users/concepts/user/statuses", "Statuses"),
      ], { link: "users/concepts/user/index" }),
      cat("Consent", [
        doc("users/concepts/consent/sca", "Strong Customer Authentication"),
        doc("users/concepts/consent/server-to-server", "Server-to-server"),
        doc("users/concepts/consent/statuses", "Statuses"),
      ], { link: "users/concepts/consent/index" }),
      cat("Identifications", [
        doc("users/concepts/identifications/levels-processes", "Levels and processes"),
        doc("users/concepts/identifications/statuses", "Statuses"),
      ], { link: "users/concepts/identifications/index" }),
    ], "users/concepts/index", "ia-type-concept"),
    top("Guides", [
      cat("User operations", [
        cat("Deactivate a user", [
          doc("users/guides/user-operations/deactivate/from-the-dashboard", "From the Dashboard"),
          doc("users/guides/user-operations/deactivate/using-the-api", "Using the API"),
        ], { link: "users/guides/user-operations/deactivate/index" }),
        cat("Export users", [
          doc("users/guides/user-operations/export/from-the-dashboard", "From the Dashboard"),
          doc("users/guides/user-operations/export/using-the-api", "Using the API"),
        ], { link: "users/guides/user-operations/export/index" }),
        cat("Get user info", [
          doc("users/guides/user-operations/get-info/from-the-dashboard", "From the Dashboard"),
          doc("users/guides/user-operations/get-info/one-user", "One user"),
          doc("users/guides/user-operations/get-info/multiple-users", "Multiple users"),
          doc("users/guides/user-operations/get-info/user-list", "User list"),
          doc("users/guides/user-operations/get-info/identifications", "Identifications"),
          doc("users/guides/user-operations/get-info/latest-identification", "Latest identification"),
        ], { link: "users/guides/user-operations/get-info/index" }),
        doc("users/guides/user-operations/manage-identification", "Manage user identification"),
        doc("users/guides/user-operations/troubleshoot-passcode-reset", "Troubleshoot passcode resets"),
      ]),
      cat("Consent", [
        doc("users/guides/consent/create-multiconsent", "Create a multi-consent"),
        doc("users/guides/consent/configure-notifications", "Configure notifications"),
        doc("users/guides/consent/implement-s2s", "Implement server-to-server"),
        doc("users/guides/consent/integrate-sca", "Integrate SCA in a mobile app"),
        doc("users/guides/consent/integrate-sca-web", "Integrate SCA in a web app"),
        doc("users/guides/consent/cancel", "Cancel a consent"),
      ]),
      doc("users/guides/sandbox-identifications", "Sandbox: identifications"),
    ], "users/guides/index", "ia-type-guide"),
    top("Resources", [
      cat("Identity methods (Expert, PVID, QES)", [
        doc("users/reference/identity-methods/expert", "Expert"),
        doc("users/reference/identity-methods/pvid", "PVID"),
        doc("users/reference/identity-methods/qes", "QES"),
        doc("users/reference/identity-methods/recommendations", "Recommendations by country"),
      ], { link: "users/reference/identity-methods/index" }),
      doc("users/reference/sensitive-operations", "Sensitive operations"),
    ], "users/reference/index", "ia-type-ref"),
  ],

  // DOC-1884 — Developer resources is a path of lessons, never a
  // Concepts/Guides/Resources split. Sidebar order IS the learning path (the
  // paginator follows it). Only the overview and Test in Sandbox are hubs; the
  // other chapters are categories without a link, so a click lands on the
  // overview. Each chapter's one-line description feeds the navbar dropdown.
  buildSidebar: [
    doc("build/index", "Developer resources overview"),
    top("API basics", [
      doc("build/graphql", "GraphQL basics"),
      doc("build/endpoints-and-limits", "Endpoints and limits"),
    ], undefined, undefined, "GraphQL basics, endpoints, and limits."),
    top("Authentication", [
      doc("build/authentication", "Choose your token"),
      doc("build/authentication/project-access-tokens", "Project access tokens"),
      doc("build/authentication/user-access-tokens", "User access tokens"),
    ], undefined, undefined, "Choose a token and get it."),
    top("Call the API", [
      doc("build/first-api-call", "Make your first API call"),
      doc("build/errors-rejections", "Errors and rejections"),
      doc("build/pagination", "Pagination"),
      doc("build/idempotency", "Idempotency"),
    ], undefined, undefined, "Your first call, errors and rejections, pagination, and idempotency."),
    top("Test in Sandbox", [
      doc("build/test-in-sandbox/sandbox-users", "Sandbox users"),
      doc("build/test-in-sandbox/event-simulator", "Event Simulator"),
      doc("build/test-in-sandbox/testing-api", "Testing API"),
      doc("build/test-in-sandbox/sandbox-walkthrough", "Sandbox walkthrough"),
    ], "build/test-in-sandbox/index", undefined, "Sandbox users, the Event Simulator, and the Testing API."),
    top("Events", [
      doc("build/events/webhooks", "Webhooks"),
      doc("build/events/webhook-events", "Webhook events"),
      doc("build/events/payment-control", "Payment control"),
    ], undefined, undefined, "Webhooks, webhook events, and payment control."),
    top("Tools", [
      doc("build/tools/api-explorer", "API Explorer"),
      doc("build/tools/postman-collection", "Postman collection"),
      doc("build/tools/mcp-servers", "MCP servers"),
    ], undefined, undefined, "API Explorer, Postman collection, and MCP servers."),
    doc("build/integration-checklist", "Integration checklist"),
  ],
}));