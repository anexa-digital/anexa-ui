/** The application's authorized, versioned manual catalog. All links are root-relative to that application. */
export interface HelpSection {
  id: string;
  title: string;
  href: string;
  excerpt?: string;
  text?: string;
  moduleId?: string;
  screenIds?: readonly string[];
  keywords?: readonly string[];
  aliases?: readonly string[];
  breadcrumbs?: readonly string[];
  audiences?: readonly string[];
}

export interface HelpCatalog {
  schemaVersion: 1;
  appId: string;
  appVersion: string;
  locale: string;
  manualHref?: string;
  sections: readonly HelpSection[];
}

export interface HelpContext {
  moduleId?: string;
  screenId?: string;
  locale?: string;
  audiences?: readonly string[];
}

export interface HelpResult {
  sectionId: string;
  title: string;
  href: string;
  excerpt?: string;
  breadcrumbs: readonly string[];
  matchKind: "lexical" | "semantic" | "hybrid";
}

export interface HelpSearchResponse {
  status: "ok" | "no-match" | "cancelled";
  results: readonly HelpResult[];
  degraded?: boolean;
}

/** Future local Worker adapter: ranks only catalog IDs; never supplies links or generated text. */
export type HelpSemanticSearch = (request: {
  query: string;
  context: HelpContext;
  candidateIds: readonly string[];
  signal: AbortSignal;
}) => Promise<readonly string[]>;

export interface HelpEngineOptions {
  semanticSearch?: HelpSemanticSearch;
  semanticTimeoutMs?: number;
  maxResults?: number;
}

export interface HelpEngine {
  suggest(context?: HelpContext): readonly HelpResult[];
  search(query: string, context?: HelpContext, signal?: AbortSignal): Promise<HelpSearchResponse>;
}
