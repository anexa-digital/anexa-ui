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
});
