// Headless, opt-in entrypoint. No React, DOM access, external calls or model imports.
export { createSmartHelpEngine, HELP_MAX_QUERY_CHARS, isHelpHref, validateHelpCatalog } from "./lib/smart-help/engine";
export type { HelpCatalog, HelpContext, HelpEngine, HelpEngineOptions, HelpResult, HelpSearchResponse, HelpSection, HelpSemanticSearch } from "./lib/smart-help/types";
