import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { createSmartHelpEngine, isHelpHref, type HelpCatalog, type HelpContext, type HelpEngine, type HelpEngineOptions } from "../../smart-help-core";

interface SmartHelpState {
  open: boolean;
  setOpen: (open: boolean) => void;
  context: HelpContext;
  engine: HelpEngine | null;
  manualHref?: string;
  catalogKey: string;
}

const SmartHelpContext = createContext<SmartHelpState | null>(null);

export function useSmartHelp(): SmartHelpState {
  const state = useContext(SmartHelpContext);
  if (!state) throw new Error("SmartHelpProvider is required");
  return state;
}

const EMPTY_CONTEXT: HelpContext = {};

/** One provider per application. Keep catalog and adapter options stable between renders. */
export function SmartHelpProvider({ catalog, context = EMPTY_CONTEXT, options, children }: {
  catalog: HelpCatalog;
  context?: HelpContext;
  options?: HelpEngineOptions;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const engine = useMemo(() => {
    if (!open) return null;
    try {
      return createSmartHelpEngine(catalog, options);
    } catch {
      // A malformed catalog must not prevent the application shell from rendering.
      return null;
    }
  }, [open, catalog, options]);
  const value = useMemo(() => ({
    open, setOpen, context, engine,
    manualHref: engine && isHelpHref(catalog.manualHref) ? catalog.manualHref : undefined,
    catalogKey: JSON.stringify([catalog.appId, catalog.appVersion, catalog.locale]),
  }), [open, context, engine, catalog]);
  return <SmartHelpContext.Provider value={value}>{children}</SmartHelpContext.Provider>;
}
