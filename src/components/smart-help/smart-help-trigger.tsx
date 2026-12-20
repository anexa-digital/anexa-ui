import { useEffect, useMemo, useRef } from "react";
import { t } from "../../i18n";
import { useCommands } from "../command-palette";
import { buttonClass } from "../controls";
import { KeyHint, useShortcut } from "../shortcuts";
import { useSmartHelp } from "./smart-help-provider";

function HelpShortcut({ shortcut }: { shortcut: string }) {
  const { setOpen } = useSmartHelp();
  useShortcut(shortcut, (event) => {
    event.preventDefault();
    setOpen(true);
  }, { description: t("help.title"), group: "general", global: true });
  return null;
}

/** A header action; place it inside AppShell so the existing keyboard registry is available. */
export function SmartHelpTrigger({ shortcut }: { shortcut?: string }) {
  const { open, setOpen } = useSmartHelp();
  const ref = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) ref.current?.focus();
    wasOpen.current = open;
  }, [open]);
  const commands = useMemo(() => [{
    id: "kit.smart-help", label: t("help.title"), keywords: t("help.commandKeywords"),
    run: () => setOpen(true), ...(shortcut ? { keys: shortcut } : {}),
  }], [setOpen, shortcut]);
  useCommands(commands);
  return (
    <>
      {shortcut && <HelpShortcut shortcut={shortcut} />}
      <button ref={ref} type="button" className={buttonClass} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        {t("help.title")}{shortcut && <KeyHint keys={shortcut} />}
      </button>
    </>
  );
}
