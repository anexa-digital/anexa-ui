import { describe, expect, test } from "bun:test";

import { timeSeriesShape } from "./time-series";

const PAD = { top: 10, right: 10, bottom: 30, left: 40 };

describe("timeSeriesShape", () => {
  test("each moment has its band, and the scale starts at zero and grows to round ticks", () => {
    const shape = timeSeriesShape([[0], [50], [90]], 1, 350, 140, PAD);
    expect(shape.slots.map((slot) => slot.center)).toEqual([90, 190, 290]);
    expect(shape.ticks.map((tick) => tick.value)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(shape.baseline).toBe(110);
    expect(shape.ticks.at(-1)?.y).toBe(10);
    expect(shape.lines).toEqual([["M90,110 L190,60 L290,20"]]);
    expect(shape.bars).toEqual([[]]);
  });

  test("a gap keeps its place and breaks the line; a value alone is a dot", () => {
    const shape = timeSeriesShape([[0], [100], [null], [50], [null]], 1, 550, 140, PAD);
    expect(shape.lines).toEqual([["M90,110 L190,10"]]);
    expect(shape.dots).toEqual([[{ x: 390, y: 60 }]]);
  });

  test("bars stand side by side inside the band, from zero, one per series with a value", () => {
    const shape = timeSeriesShape(
      [
        [100, 50],
        [null, 100],
      ],
      2,
      250,
      140,
      PAD,
      "bars",
    );
    expect(shape.lines).toEqual([[], []]);
    expect(shape.bars[0]).toEqual([{ index: 0, x: 68, y: 10, width: 21, height: 100 }]);
    expect(shape.bars[1]).toEqual([
      { index: 0, x: 90, y: 60, width: 21, height: 50 },
      { index: 1, x: 190, y: 10, width: 21, height: 100 },
    ]);
  });

  test("a negative value hangs below the baseline", () => {
    const shape = timeSeriesShape([[-50], [50]], 1, 250, 140, PAD, "bars");
    const [below, above] = shape.bars[0] ?? [];
    expect(shape.baseline).toBe(60);
    expect(below).toMatchObject({ y: 60, height: 41.67 });
    expect(above).toMatchObject({ y: 18.33, height: 41.67 });
  });

  test("only the labels that fit are drawn", () => {
    const month = Array.from({ length: 31 }, () => [1]);
    expect(timeSeriesShape(month, 1, 330, 140, PAD).labelled).toEqual([0, 7, 14, 21, 28]);
    expect(timeSeriesShape([[1], [2]], 1, 330, 140, PAD).labelled).toEqual([0, 1]);
  });

  test("no moments, all gaps and a flat series never give NaN", () => {
    for (const values of [[], [[null], [null]], [[4], [4]], [[0], [0]], [[Number.NaN], [Number.POSITIVE_INFINITY]]]) {
      for (const kind of ["line", "bars"] as const) {
        const text = JSON.stringify(timeSeriesShape(values, 1, 300, 140, PAD, kind));
        expect(text).not.toContain("null");
        expect(text).not.toContain("NaN");
      }
    }
    expect(timeSeriesShape([], 1, 300, 140, PAD).slots).toEqual([]);
  });
});
