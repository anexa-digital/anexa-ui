import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SegmentDigits, drawable, segmentsOf } from "./segment-digits";

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe("segmentsOf", () => {
  test("every digit lights the segments of a seven-segment display", () => {
    expect(segmentsOf("0")).toBe("abcdef");
    expect(segmentsOf("1")).toBe("bc");
    expect(segmentsOf("7")).toBe("abc");
    expect(segmentsOf("8")).toBe("abcdefg");
  });

  test("a minus sign is the middle bar, and what a display cannot draw lights nothing", () => {
    expect(segmentsOf("-")).toBe("g");
    expect(segmentsOf(" ")).toBe("");
    expect(segmentsOf("k")).toBe("");
  });
});

describe("drawable", () => {
  test("figures, signs, separators and spaces can be drawn; a word cannot", () => {
    expect(drawable("-12.480,50")).toBe(true);
    expect(drawable("1 234")).toBe(true);
    expect(drawable("Err")).toBe(false);
    expect(drawable("12 kg")).toBe(false);
  });
});

describe("SegmentDigits", () => {
  test("draws one cell per character, so trailing zeros stay on the display", () => {
    const html = renderToStaticMarkup(<SegmentDigits value="12.480,00" />);
    expect(count(html, "data-digit")).toBe(7);
    expect(count(html, "data-separator")).toBe(2);
    expect(count(html, 'data-digit="0"')).toBe(3);
  });

  test("lights only the segments of each figure", () => {
    const html = renderToStaticMarkup(<SegmentDigits value="1" ghost={false} />);
    expect(count(html, "data-lit")).toBe(2);
  });

  test("the unlit segments stay faintly visible behind the figure, as on a real panel", () => {
    expect(count(renderToStaticMarkup(<SegmentDigits value="1" />), "data-ghost")).toBe(5);
    expect(count(renderToStaticMarkup(<SegmentDigits value="1" ghost={false} />), "data-ghost")).toBe(0);
  });

  test("a negative value shows its sign", () => {
    const html = renderToStaticMarkup(<SegmentDigits value="-5" ghost={false} />);
    expect(html).toContain('data-digit="-"');
    expect(count(html, "data-lit")).toBe(1 + 5);
  });

  test("on its own it is an image named by its value; inside a labelled readout it stays silent", () => {
    expect(renderToStaticMarkup(<SegmentDigits value="12,5" />)).toContain('role="img" aria-label="12,5"');
    const silent = renderToStaticMarkup(<SegmentDigits value="12,5" aria-hidden />);
    expect(silent).toContain('aria-hidden="true"');
    expect(silent).not.toContain("role=");
  });

  test("with the decimal mark named, grouping points and spaces are air", () => {
    const html = renderToStaticMarkup(<SegmentDigits value="1.234.567,8" decimal="," />);
    expect(count(html, "data-group")).toBe(2);
    expect(count(html, "data-separator")).toBe(1);
    expect(count(html, "data-digit")).toBe(8);
    const english = renderToStaticMarkup(<SegmentDigits value="1,234.5" decimal="." />);
    expect(english).toContain('data-separator="."');
    expect(count(english, "data-group")).toBe(1);
  });
});
