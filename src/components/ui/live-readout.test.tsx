import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LiveReadout, type ReadoutState } from "./live-readout";

const draw = (state: ReadoutState, signal?: boolean) =>
  renderToStaticMarkup(<LiveReadout label="Báscula 1" value="12.480" unit="kg" state={state} signal={signal} />);

describe("LiveReadout", () => {
  test("without the signal the panel keeps its neutral frame in every state", () => {
    for (const state of ["stable", "moving", "no-signal", "out-of-range", "off"] as const) {
      const html = draw(state);
      expect(html).toContain("border-[var(--line-strong)]");
      expect(html).not.toContain("data-signal");
    }
  });

  test("the signal paints the whole panel like a traffic light: green at rest, amber moving, red without a value", () => {
    const tones = { stable: "ok", moving: "warn", "no-signal": "bad", "out-of-range": "bad" } as const;
    for (const [state, tone] of Object.entries(tones)) {
      const html = draw(state as ReadoutState, true);
      expect(html).toContain(`data-signal="${tone}"`);
      expect(html).toContain(`border-[var(--${tone})]`);
      expect(html).toContain(`bg-[var(--${tone}-soft)]`);
      expect(html).not.toContain("border-[var(--line-strong)]");
    }
  });

  test("the figure takes the colour of the light while there is a value to read", () => {
    expect(draw("stable", true)).toMatch(/<p[^>]*text-\[var\(--ok\)\]/);
    expect(draw("moving", true)).toMatch(/<p[^>]*text-\[var\(--warn\)\]/);
  });

  test("an instrument that is off has no light to show", () => {
    const html = draw("off", true);
    expect(html).toContain("border-[var(--line-strong)]");
    expect(html).not.toContain("data-signal");
  });

  test("the state is still said in words: colour is never the only cue", () => {
    expect(draw("stable", true)).toContain("data-readout-state");
  });
  const lcd = (state: ReadoutState, value: string | null = "12.480,50") =>
    renderToStaticMarkup(<LiveReadout display="lcd" label="Báscula 1" value={value} unit="kg" state={state} signal />);

  test("the plain display draws no segments: nothing changes for who never asked for the panel", () => {
    const html = draw("stable", true);
    expect(html).not.toContain("data-digit");
    expect(html).toContain('data-display="plain"');
  });

  test("the lcd display draws the figure in segments and keeps the text for tests, with every decimal", () => {
    const html = lcd("stable");
    expect(html).toContain('data-display="lcd"');
    expect(html.split("data-digit").length - 1).toBe(7);
    expect(html.split("data-separator").length - 1).toBe(2);
    expect(html).toMatch(/data-readout-value[^>]*><span class="sr-only">12\.480,50<\/span>/);
  });

  test("the lcd display keeps the state, the light and the word of every state", () => {
    const tones = { stable: "ok", moving: "warn", "no-signal": "bad", "out-of-range": "bad" } as const;
    for (const [state, tone] of Object.entries(tones)) {
      const html = lcd(state as ReadoutState);
      expect(html).toContain(`data-state="${state}"`);
      expect(html).toContain(`data-signal="${tone}"`);
      expect(html).toContain("data-readout-state");
    }
    expect(lcd("off")).not.toContain("data-signal");
  });

  test("without a value the lcd never shows a stale figure, and each reason has its own drawing", () => {
    const cells = (html: string, char: string) => html.split(`data-digit="${char}"`).length - 1;
    for (const state of ["no-signal", "out-of-range", "off"] as const) {
      expect(lcd(state)).not.toContain('data-digit="1"');
      expect(lcd(state)).toContain("— — —");
    }
    expect(cells(lcd("no-signal"), "-")).toBe(3);
    expect(cells(lcd("out-of-range"), "‾")).toBe(5);
    expect(lcd("off")).not.toContain("data-lit");
    expect(lcd("stable", null)).toContain("— — —");
  });

  test("with the decimal mark known, thousands are air and only the decimal is a point", () => {
    const html = renderToStaticMarkup(<LiveReadout display="lcd" decimal="," label="Báscula 1" value="12.480,50" unit="kg" state="stable" />);
    expect(html.split("data-group").length - 1).toBe(1);
    expect(html.split("data-separator").length - 1).toBe(1);
    expect(html).toContain('data-separator=","');
    expect(html.split("data-digit").length - 1).toBe(7);
    expect(html).toContain('<span class="sr-only">12.480,50</span>');
  });

  test("while it moves the lcd figure dims: the state is not the colour of the glass alone", () => {
    expect(lcd("moving")).toMatch(/opacity-55[^>]*style="font-size/);
    expect(lcd("stable")).not.toContain("opacity-55");
  });

  test("the unit stands beside the lcd figure as written, outside the figure's text", () => {
    const html = renderToStaticMarkup(<LiveReadout display="lcd" label="Tanque" value="250" unit="mL" state="stable" />);
    expect(html).toMatch(/<\/svg><\/span><\/span><span[^>]*>mL<\/span>/);
    expect(html).not.toMatch(/uppercase[^>]*>mL/);
    expect(lcd("no-signal")).not.toContain(">kg<");
  });

  test("a text the segments cannot draw is written, never left as blank cells", () => {
    const html = renderToStaticMarkup(<LiveReadout display="lcd" label="Báscula 1" value="Err 12" unit="kg" state="stable" />);
    expect(html).not.toContain("data-digit");
    expect(html).toContain(">Err 12</span>");
  });

  test("the lcd figure shrinks to its glass instead of losing its leading digits", () => {
    expect(lcd("stable")).toMatch(/font-size:min\([^)]*cqw\)/);
  });
});
