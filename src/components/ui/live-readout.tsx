import { useEffect, useRef, useState, type ReactNode } from "react";

import { t } from "../../i18n";
import { SegmentDigits, drawable } from "./segment-digits";

// What an instrument can be doing when its value is read (a scale, a meter, a counter): each app maps its
// device's states onto these.
export type ReadoutState = "stable" | "moving" | "no-signal" | "out-of-range" | "off";

const STATE_KEY: Record<ReadoutState, string> = {
  stable: "readout.stable",
  moving: "readout.moving",
  "no-signal": "readout.noSignal",
  "out-of-range": "readout.outOfRange",
  off: "readout.off",
};

const STATE_COLOR: Record<ReadoutState, string> = {
  stable: "text-[var(--ok)]",
  moving: "text-[var(--warn)]",
  "no-signal": "text-[var(--bad)]",
  "out-of-range": "text-[var(--bad)]",
  off: "text-[var(--muted)]",
};

// The traffic light of `signal`: the tone each state lights, and what the panel and the figure wear for it. The
// classes are written out so Tailwind finds them. An instrument that is off has no light.
type SignalTone = "ok" | "warn" | "bad";

const SIGNAL_TONE: Partial<Record<ReadoutState, SignalTone>> = {
  stable: "ok",
  moving: "warn",
  "no-signal": "bad",
  "out-of-range": "bad",
};

const SIGNAL_PANEL: Record<SignalTone, string> = {
  ok: "border-[var(--ok)] bg-[var(--ok-soft)]",
  warn: "border-[var(--warn)] bg-[var(--warn-soft)]",
  bad: "border-[var(--bad)] bg-[var(--bad-soft)]",
};

const SIGNAL_FIGURE: Record<SignalTone, string> = {
  ok: "text-[var(--ok)]",
  warn: "text-[var(--warn)]",
  bad: "text-[var(--bad)]",
};

const SIZE = {
  md: { figure: "text-4xl", unit: "text-lg", pad: "p-3" },
  lg: { figure: "text-6xl", unit: "text-2xl", pad: "p-4" },
  xl: { figure: "text-8xl", unit: "text-3xl", pad: "p-5" },
};

// The lcd display: an instrument's own panel, a dark bezel around a glass. It keeps its colours in every skin and
// mode (tokens --lcd-*), as a device on a desk does; the state on the bezel uses the panel's own lights.
const LCD_LIGHT: Record<ReadoutState, string> = {
  stable: "text-[var(--lcd-ok)]",
  moving: "text-[var(--lcd-warn)]",
  "no-signal": "text-[var(--lcd-bad)]",
  "out-of-range": "text-[var(--lcd-bad)]",
  off: "text-[var(--lcd-on-bezel)] opacity-40",
};

// The figure is read from across a desk: these are ceilings, the glass decides (see widthInEm).
const LCD_SIZE = { md: "3rem", lg: "5rem", xl: "8rem" };
const PLACEHOLDER = "— — —";
// What the glass shows without a value, one drawing per reason: dashes when the signal is lost, a bar along the
// top beyond the range, nothing but the unlit segments when the instrument is off.
const LCD_IDLE: Partial<Record<ReadoutState, string>> = { "out-of-range": "‾‾‾‾‾", off: "     " };
const UNIT_SCALE = 0.28;

// The width of a figure in em of its own size: a digit and its gap, a narrower cell for a decimal mark, a sliver
// of air for grouping, and the unit beside it. The glass divides its width by this, so a long figure shrinks
// whole: a weight never loses its leading digits.
function widthInEm(text: string, decimal: string | undefined, unit: string): number {
  let width = 0.3 + (unit ? 0.2 + unit.length * 0.62 * UNIT_SCALE : 0);
  for (const char of text) {
    if (char !== "." && char !== "," && char.trim() !== "") width += 0.68;
    else if (decimal && char !== decimal) width += 0.28;
    else width += char.trim() === "" ? 0.68 : 0.29;
  }
  return width;
}

/** What a screen reader hears when the value comes to rest; nothing while it moves. */
export function readoutAnnouncement(state: ReadoutState, value: string | null, unit: string): string {
  if (state === "stable" && value !== null) return `${value} ${unit}, ${t(STATE_KEY.stable)}`.trim();
  if (state === "no-signal" || state === "out-of-range") return t(STATE_KEY[state]);
  return "";
}

/**
 * The live value of an instrument, large enough to read from across the desk, with its state in a word and a
 * light. The figure changes many times a second, so it is silent to screen readers; a polite region speaks only
 * when the value comes to rest or the signal is lost.
 */
export function LiveReadout({
  label,
  value,
  unit = "",
  state,
  size = "lg",
  display = "plain",
  decimal,
  signal = false,
  hint,
  children,
  className = "",
}: {
  label: string;
  /** Already formatted by the app (separators, decimals); null when there is nothing to show. */
  value: string | null;
  unit?: string;
  state: ReadoutState;
  size?: keyof typeof SIZE;
  /**
   * How the figure is drawn: `plain` in the skin's own type, `lcd` as an instrument panel (dark bezel, glass,
   * seven-segment digits) for a station where the reading is the screen.
   */
  display?: "plain" | "lcd";
  /**
   * The decimal mark of `value`, for the lcd display: the other separator is grouping and is drawn as air, because
   * on an instrument a point is always a decimal point. Without it the figure is drawn as written.
   */
  decimal?: "," | ".";
  /**
   * Paints the whole panel like a traffic light, for a reading someone waits on from a distance: green at rest,
   * amber while it moves, red without a value. The state is still said in words.
   */
  signal?: boolean;
  /** A short line under the state: who controls the instrument, why it is off. */
  hint?: ReactNode;
  /** Actions beside the reading (take control, capture). */
  children?: ReactNode;
  className?: string;
}) {
  const sizes = SIZE[size];
  const shown = state === "stable" || state === "moving" ? value : null;
  const tone = signal ? SIGNAL_TONE[state] : undefined;
  const figure = tone ? SIGNAL_FIGURE[tone] : state === "moving" ? "text-[var(--muted)]" : "text-[var(--ink)]";
  const announcement = readoutAnnouncement(state, value, unit);
  // Spoken once the value has held for a moment: a brief rest between two movements is not worth a sentence.
  const [spoken, setSpoken] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSpoken(announcement), announcement ? 700 : 0);
    return () => clearTimeout(timer.current);
  }, [announcement]);

  const status = (
    <span role="status" aria-live="polite" className="sr-only">
      {spoken}
    </span>
  );

  if (display === "lcd") {
    const drawn = shown ?? LCD_IDLE[state] ?? "---";
    // A text seven segments cannot draw (a word, a symbol) is written in the figures' face instead of leaving
    // blank cells that would read as a shorter number.
    const segments = drawable(drawn);
    const unitShown = shown !== null ? unit : "";
    return (
      <section aria-label={label} data-state={state} data-signal={tone} data-display="lcd" className={`flex flex-col gap-2 ${className}`}>
        <div className={`lcd flex flex-col gap-2 rounded-[var(--radius-md)] ${sizes.pad}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="label">{label}</span>
            <i aria-hidden className={`led ${LCD_LIGHT[state]}`} />
          </div>
          <div className="lcd-glass flex flex-col gap-1 rounded-[var(--radius-sm)] px-3 py-2">
            {/* The state is an annunciator on the glass, in the glass's own ink: read with the figure, in any light. */}
            <span data-readout-state className="text-xs font-semibold uppercase tracking-wider">
              {t(STATE_KEY[state])}
            </span>
            <p aria-hidden className="flex justify-end [container-type:inline-size]">
              <span
                className={`inline-flex items-end gap-[0.2em] transition-opacity ${state === "moving" ? "opacity-55" : ""}`}
                style={{ fontSize: `min(${LCD_SIZE[size]}, ${(100 / widthInEm(drawn, shown === null ? undefined : decimal, unitShown)).toFixed(2)}cqw)` }}
              >
                <span data-readout-value className="inline-flex">
                  {/* The figure as text, for tests and for copying: the segments are drawn. */}
                  <span className="sr-only">{shown ?? PLACEHOLDER}</span>
                  {segments ? <SegmentDigits aria-hidden value={drawn} decimal={shown === null ? undefined : decimal} className="-skew-x-6" /> : <span className="num font-semibold leading-none">{drawn}</span>}
                </span>
                {unitShown && (
                  <span className="font-semibold leading-none" style={{ fontSize: `${UNIT_SCALE}em` }}>
                    {unitShown}
                  </span>
                )}
              </span>
            </p>
          </div>
        </div>
        {(hint || children) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hint ? <p className="text-xs text-[var(--muted)]">{hint}</p> : <span />}
            {children && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{children}</div>}
          </div>
        )}
        {status}
      </section>
    );
  }

  return (
    <section
      aria-label={label}
      data-state={state}
      data-signal={tone}
      data-display="plain"
      className={`flex flex-col gap-2 rounded-[var(--radius-md)] border transition-colors ${tone ? SIGNAL_PANEL[tone] : "border-[var(--line-strong)] bg-[var(--surface)]"} ${sizes.pad} ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="label">{label}</span>
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium ${STATE_COLOR[state]}`}>
          <i aria-hidden className="led" />
          <span data-readout-state>{t(STATE_KEY[state])}</span>
        </span>
      </div>
      <div className="flex items-end justify-between gap-4">
        <p aria-hidden className={`num flex min-w-0 items-baseline gap-2 font-semibold leading-none ${figure}`}>
          <span data-readout-value className={`${sizes.figure} truncate`}>
            {shown ?? PLACEHOLDER}
          </span>
          {unit && shown !== null && <span className={`${sizes.unit} font-medium text-[var(--muted)]`}>{unit}</span>}
        </p>
        {children && <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">{children}</div>}
      </div>
      {hint && <p className="text-xs text-[var(--muted)]">{hint}</p>}
      {status}
    </section>
  );
}
