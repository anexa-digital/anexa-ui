import type { MouseEvent } from "react";
import { t } from "../../i18n";
import { isHelpHref, type HelpResult } from "../../smart-help-core";

export type OpenHelpArticle = (href: string) => void;

export function helpLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string, onOpenArticle?: OpenHelpArticle) {
  if (onOpenArticle && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    onOpenArticle(href);
  }
}

/** Links and excerpts are from the manual catalog, never produced by the optional search adapter. */
export function SmartHelpResults({ results, onOpenArticle }: { results: readonly HelpResult[]; onOpenArticle?: OpenHelpArticle }) {
  return (
    <ul aria-label={t("help.results")} className="flex flex-col divide-y divide-[var(--line)]">
      {results.filter((item) => isHelpHref(item.href)).map((item) => (
        <li key={item.sectionId} className="flex flex-col gap-1 py-2">
          <a href={item.href} onClick={(event) => helpLinkClick(event, item.href, onOpenArticle)}
            className="break-words font-medium text-[var(--accent)] underline underline-offset-2 pointer-coarse:min-h-[var(--touch)]">
            {item.title}
          </a>
          {item.breadcrumbs.length > 0 && <p className="break-words text-xs text-[var(--muted)]">{item.breadcrumbs.join(" / ")}</p>}
          {item.excerpt && <p className="break-words leading-relaxed">{item.excerpt}</p>}
        </li>
      ))}
    </ul>
  );
}
