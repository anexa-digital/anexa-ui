import type { HelpCatalog, HelpContext, HelpEngine, HelpEngineOptions, HelpResult, HelpSection } from "./types";

export const HELP_MAX_QUERY_CHARS = 300;
const MAX_SECTIONS = 1_000;
const MAX_INDEX_CHARS = 1_000_000;
const STOP_WORDS = new Set("a al como con de del el en es esta este la las lo los me mi para por que se si su un una y yo puedo".split(" "));

function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function words(text: string): string[] {
  return fold(text).match(/[\p{L}\p{N}]+/gu) ?? [];
}

/** Keep links in the app, including when a catalog is loaded from a static JSON file. */
export function isHelpHref(href: unknown): href is string {
  if (typeof href !== "string" || !href.startsWith("/") || href.startsWith("//") || href.length > 2_048) return false;
  try {
    const decoded = decodeURIComponent(href);
    if (/\\|[\u0000-\u0020\u007f]/.test(href) || /\\|[\u0000-\u001f\u007f]/.test(decoded) || decoded.startsWith("//")) return false;
    const url = new URL(href, "https://smart-help.invalid");
    return url.origin === "https://smart-help.invalid" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validList(value: unknown): boolean {
  return value === undefined || (Array.isArray(value) && value.length <= 100 && value.every((item) => typeof item === "string" && item.length <= 500));
}

export function validateHelpCatalog(catalog: HelpCatalog): void {
  if (!catalog || catalog.schemaVersion !== 1 || typeof catalog.appId !== "string" || !catalog.appId ||
      typeof catalog.appVersion !== "string" || !catalog.appVersion || typeof catalog.locale !== "string" || !catalog.locale ||
      !Array.isArray(catalog.sections) || catalog.sections.length > MAX_SECTIONS ||
      (catalog.manualHref !== undefined && !isHelpHref(catalog.manualHref))) throw new Error("invalid-help-catalog");
  const ids = new Set<string>();
  let chars = 0;
  for (const section of catalog.sections) {
    if (!section || typeof section.id !== "string" || !section.id.trim() || section.id.length > 128 || ids.has(section.id) ||
        typeof section.title !== "string" || !section.title.trim() || section.title.length > 256 || !isHelpHref(section.href) ||
        (section.text !== undefined && (typeof section.text !== "string" || section.text.length > 20_000)) ||
        (section.excerpt !== undefined && (typeof section.excerpt !== "string" || section.excerpt.length > 1_000)) ||
        (section.moduleId !== undefined && typeof section.moduleId !== "string") ||
        ![section.screenIds, section.keywords, section.aliases, section.breadcrumbs, section.audiences].every(validList)) {
      throw new Error("invalid-help-section");
    }
    chars += section.title.length + (section.excerpt?.length ?? 0) + (section.text?.length ?? 0)
      + (section.keywords ?? []).reduce((sum, word) => sum + word.length, 0)
      + (section.aliases ?? []).reduce((sum, word) => sum + word.length, 0);
    if (chars > MAX_INDEX_CHARS) throw new Error("help-catalog-too-large");
    ids.add(section.id);
  }
}

function eligible(section: HelpSection, context: HelpContext): boolean {
  return !section.audiences?.length || section.audiences.some((audience) => context.audiences?.includes(audience));
}

function contextScore(section: HelpSection, context: HelpContext): number {
  return (context.screenId && section.screenIds?.includes(context.screenId) ? 2 : 0) +
    (context.moduleId && section.moduleId === context.moduleId ? 1 : 0);
}

function result(section: HelpSection, matchKind: HelpResult["matchKind"]): HelpResult {
  return { sectionId: section.id, title: section.title, href: section.href, excerpt: section.excerpt,
    breadcrumbs: section.breadcrumbs ?? [], matchKind };
}

interface IndexedSection {
  section: HelpSection;
  exact: readonly string[];
  title: Set<string>;
  keywords: Set<string>;
  body: Set<string>;
}

function indexSection(section: HelpSection): IndexedSection {
  return {
    section,
    exact: [section.id, section.title, ...(section.aliases ?? []), ...(section.keywords ?? [])].map(fold),
    title: new Set(words(section.title)),
    keywords: new Set(words([...(section.keywords ?? []), ...(section.aliases ?? [])].join(" "))),
    body: new Set(words([section.excerpt ?? "", section.text ?? ""].join(" "))),
  };
}

function rank(query: string, items: readonly IndexedSection[], context: HelpContext) {
  const normalized = fold(query);
  const terms = [...new Set(words(query).filter((word) => !STOP_WORDS.has(word)))];
  return items.flatMap((item) => {
    const exact = item.exact.includes(normalized);
    let score = 0;
    let matched = 0;
    for (const term of terms) {
      const weight = item.title.has(term) ? 6 : item.keywords.has(term) ? 4 : item.body.has(term) ? 1 : 0;
      if (weight) matched++;
      score += weight;
    }
    // Context cannot rescue an otherwise unrelated section.
    if (!exact && (!terms.length || matched / terms.length < 0.5 || score < 4)) return [];
    return [{ item, exact, score: score + (exact ? 100 : 0) + contextScore(item.section, context) }];
  }).sort((a, b) => b.score - a.score || a.item.section.id.localeCompare(b.item.section.id));
}

async function semanticWithTimeout(
  semantic: NonNullable<HelpEngineOptions["semanticSearch"]>,
  query: string,
  context: HelpContext,
  candidateIds: readonly string[],
  timeout: number,
  signal?: AbortSignal,
): Promise<readonly string[]> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) abort();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;
  try {
    const interrupted = new Promise<never>((_, reject) => {
      onAbort = () => reject(new Error("help-search-interrupted"));
      if (controller.signal.aborted) onAbort();
      else controller.signal.addEventListener("abort", onAbort, { once: true });
    });
    timer = setTimeout(abort, timeout);
    const task = Promise.resolve().then(() => {
      if (controller.signal.aborted) throw new Error("help-search-interrupted");
      return semantic({ query, context, candidateIds, signal: controller.signal });
    });
    return await Promise.race([task, interrupted]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    if (onAbort) controller.signal.removeEventListener("abort", onAbort);
    signal?.removeEventListener("abort", abort);
  }
}

/** Lightweight local engine. Semantic inference is optional and implemented by a later Worker adapter. */
export function createSmartHelpEngine(catalog: HelpCatalog, options: HelpEngineOptions = {}): HelpEngine {
  validateHelpCatalog(catalog);
  const limit = Math.max(1, Math.min(10, Number.isFinite(options.maxResults) ? Math.trunc(options.maxResults!) : 3));
  const timeout = Math.max(100, Math.min(30_000, Number.isFinite(options.semanticTimeoutMs) ? options.semanticTimeoutMs! : 5_000));
  const indexed = catalog.sections.map(indexSection);
  const allowed = (context: HelpContext) => context.locale && context.locale !== catalog.locale
    ? [] : indexed.filter(({ section }) => eligible(section, context));
  return {
    suggest(context = {}) {
      return allowed(context).filter(({ section }) => contextScore(section, context) > 0)
        .sort((a, b) => contextScore(b.section, context) - contextScore(a.section, context) || a.section.id.localeCompare(b.section.id))
        .slice(0, limit).map(({ section }) => result(section, "lexical"));
    },
    async search(input, context = {}, signal) {
      if (signal?.aborted) return { status: "cancelled", results: [] };
      const query = input.trim().slice(0, HELP_MAX_QUERY_CHARS);
      if (!query) return { status: "no-match", results: [] };
      const candidates = allowed(context);
      const ranked = rank(query, candidates, context);
      const lexical = ranked.slice(0, limit).map(({ item }) => result(item.section, "lexical"));
      if (!options.semanticSearch || !candidates.length || (ranked[0]?.exact && !ranked[1]?.exact)) {
        return { status: lexical.length ? "ok" : "no-match", results: lexical };
      }
      try {
        const byId = new Map(candidates.map(({ section }) => [section.id, section]));
        const ids = await semanticWithTimeout(options.semanticSearch, query, context, [...byId.keys()], timeout, signal);
        if (signal?.aborted) return { status: "cancelled", results: [] };
        // Provider output cannot invent results, override URLs or expose excluded sections.
        if (!Array.isArray(ids)) throw new Error("invalid-help-ranking");
        const combined = [...new Set([...ids.slice(0, MAX_SECTIONS), ...lexical.map((item) => item.sectionId)])]
          .filter((id) => byId.has(id)).slice(0, limit);
        const lexicalIds = new Set(lexical.map((item) => item.sectionId));
        const semanticIds = new Set(ids.slice(0, MAX_SECTIONS));
        const results = combined.map((id) => result(byId.get(id)!, lexicalIds.has(id) ? (semanticIds.has(id) ? "hybrid" : "lexical") : "semantic"));
        return { status: results.length ? "ok" : "no-match", results };
      } catch {
        if (signal?.aborted) return { status: "cancelled", results: [] };
        return { status: lexical.length ? "ok" : "no-match", results: lexical, degraded: true };
      }
    },
  };
}
