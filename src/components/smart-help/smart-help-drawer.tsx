import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { t } from "../../i18n";
import { HELP_MAX_QUERY_CHARS, isHelpHref, type HelpContext, type HelpEngine, type HelpSearchResponse } from "../../smart-help-core";
import { buttonClass, inputClass, primaryClass } from "../controls";
import { Drawer } from "../ui/drawer";
import { useSmartHelp } from "./smart-help-provider";
import { helpLinkClick, SmartHelpResults, type OpenHelpArticle } from "./smart-help-results";

export function SmartHelpPanel({ engine, context, manualHref, onOpenArticle }: {
  engine: HelpEngine;
  context: HelpContext;
  manualHref?: string;
  onOpenArticle?: OpenHelpArticle;
}) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState(false);
  const [response, setResponse] = useState<HelpSearchResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    setPending(false);
    setResponse(null);
    setFailed(false);
    return () => { active.current?.abort(); active.current = null; };
  }, [engine]);

  function cancel() {
    active.current?.abort();
    active.current = null;
    setPending(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    cancel();
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setFailed(false);
    setResponse(null);
    try {
      const next = await engine.search(query, context, controller.signal);
      if (active.current === controller && !controller.signal.aborted) setResponse(next);
    } catch {
      if (active.current === controller && !controller.signal.aborted) setFailed(true);
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  }

  const contextual = useMemo(() => engine.suggest(context), [engine, context]);
  const suggestions = response || pending || failed ? [] : contextual;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <form className="flex flex-col gap-2" onSubmit={submit}>
        <label className="label" htmlFor={inputId}>{t("help.question")}</label>
        <input id={inputId} value={query} onChange={(event) => setQuery(event.target.value)} maxLength={HELP_MAX_QUERY_CHARS}
          className={`${inputClass} min-w-0 w-full`} autoComplete="off" placeholder={t("help.placeholder")} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={!query.trim()} className={primaryClass}>{t("ui.search")}</button>
          {pending && <button type="button" className={buttonClass} onClick={cancel}>{t("ui.cancel")}</button>}
        </div>
      </form>
      <div role="status" aria-live="polite" className="text-[var(--muted)]">
        {pending ? t("help.searching") : failed ? t("help.unavailable") : response?.degraded ? t("help.degraded")
          : response?.status === "no-match" ? t("help.noMatch") : response?.status === "ok" ? t("help.found", { count: response.results.length }) : null}
      </div>
      {response?.status === "ok" && <SmartHelpResults results={response.results} onOpenArticle={onOpenArticle} />}
      {response?.degraded && response.status === "no-match" && <p className="text-[var(--muted)]">{t("help.noMatch")}</p>}
      {suggestions.length > 0 && <section><h3 className="label">{t("help.suggested")}</h3>
        <SmartHelpResults results={suggestions} onOpenArticle={onOpenArticle} /></section>}
      {isHelpHref(manualHref) && <a className="font-medium text-[var(--accent)] underline underline-offset-2" href={manualHref}
        onClick={(event) => helpLinkClick(event, manualHref, onOpenArticle)}>{t("help.manual")}</a>}
    </div>
  );
}

/** Mount as the last flex child of the shell's page row, or use AppShell.sidePanel. */
export function SmartHelpDrawer({ onOpenArticle }: { onOpenArticle?: OpenHelpArticle }) {
  const { open, setOpen, engine, context, manualHref, catalogKey } = useSmartHelp();
  if (!open) return null;
  // Changing screens or audience starts a fresh search and cancels the previous panel.
  const panelKey = JSON.stringify([catalogKey, context.screenId, context.moduleId, context.locale, context.audiences]);
  return (
    <Drawer id="smart-help" open title={t("help.title")} onClose={() => setOpen(false)}>
      {engine ? <SmartHelpPanel key={panelKey} engine={engine} context={context} manualHref={manualHref} onOpenArticle={onOpenArticle} />
        : <p role="status" className="text-[var(--muted)]">{t("help.unavailable")}</p>}
    </Drawer>
  );
}
