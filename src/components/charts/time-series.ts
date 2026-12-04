import { extentWithZero, linear, niceTicks } from "./scale";

// The geometry of a chart of one or more series over ordered moments (days, weeks, months). Geometry only: a number
// here decides where a mark is drawn; the figure a person reads travels beside it as text.

export type TimeSeriesKind = "line" | "bars";

export type TimeSeriesPad = { top: number; right: number; bottom: number; left: number };

export type TimeSeriesShape = {
  /** The horizontal grid: a round value and where it is drawn. */
  ticks: { value: number; y: number }[];
  /** One band per moment, in order: where it starts, how wide it is and its middle. */
  slots: { x: number; width: number; center: number }[];
  /** Where zero is drawn. */
  baseline: number;
  /** Per series, one open path per run of values; a gap starts a new one. Empty for bars. */
  lines: string[][];
  /** Per series, the values a line cannot show: one alone between gaps. Empty for bars. */
  dots: { x: number; y: number }[][];
  /** Per series, one bar per moment with a value. Empty for lines. */
  bars: { index: number; x: number; y: number; width: number; height: number }[][];
  /** The moments whose label fits under the axis. */
  labelled: number[];
};

const round = (value: number) => Math.round(value * 100) / 100;

// The room one label under the axis needs, and the widest a group of bars gets.
const LABEL_ROOM = 56;
const BAR_MAX = 22;

/**
 * The marks of a time series. `values[moment][series]` is the value of one series at one moment; `null` (or anything
 * that is not a finite number) is a moment without a value: it keeps its place, breaks a line and draws no bar. The
 * scale always includes zero and grows to round ticks.
 */
export function timeSeriesShape(
  values: readonly (readonly (number | null | undefined)[])[],
  seriesCount: number,
  width: number,
  height: number,
  pad: TimeSeriesPad,
  kind: TimeSeriesKind = "line",
): TimeSeriesShape {
  const known = (value: number | null | undefined): value is number => typeof value === "number" && Number.isFinite(value);
  const [low, high] = extentWithZero(values.flatMap((moment) => moment.filter(known)));
  const steps = niceTicks(low, high, 4);
  const first = steps[0] ?? 0;
  const last = steps.at(-1) ?? 1;
  const y = linear([first, last], [height - pad.bottom, pad.top]);
  const plot = Math.max(0, width - pad.left - pad.right);
  const band = plot / Math.max(1, values.length);
  const slots = values.map((_, index) => ({ x: round(pad.left + index * band), width: round(band), center: round(pad.left + (index + 0.5) * band) }));
  const every = Math.max(1, Math.ceil(values.length / Math.max(1, Math.floor(plot / LABEL_ROOM))));

  const shape: TimeSeriesShape = {
    ticks: steps.map((value) => ({ value, y: round(y(value)) })),
    slots,
    baseline: round(y(0)),
    lines: [],
    dots: [],
    bars: [],
    labelled: slots.map((_, index) => index).filter((index) => index % every === 0),
  };

  const group = Math.min(band * 0.7, BAR_MAX * seriesCount);
  const bar = group / Math.max(1, seriesCount);
  for (let series = 0; series < seriesCount; series += 1) {
    const lines: string[] = [];
    const dots: { x: number; y: number }[] = [];
    const bars: TimeSeriesShape["bars"][number] = [];
    let run: { x: number; y: number }[] = [];
    const close = () => {
      const start = run[0];
      if (run.length > 1) lines.push(run.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" "));
      else if (start) dots.push(start);
      run = [];
    };
    values.forEach((moment, index) => {
      const value = moment[series];
      const slot = slots[index];
      if (!known(value) || !slot) return close();
      if (kind === "bars") {
        const top = Math.min(y(value), y(0));
        bars.push({ index, x: round(slot.center - group / 2 + series * bar), y: round(top), width: round(Math.max(1, bar - 1)), height: round(Math.abs(y(value) - y(0))) });
      } else {
        run.push({ x: slot.center, y: round(y(value)) });
      }
    });
    close();
    shape.lines.push(lines);
    shape.dots.push(dots);
    shape.bars.push(bars);
  }
  return shape;
}
