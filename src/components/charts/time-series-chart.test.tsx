import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { TimeSeries } from "./charts";

const POINTS = [
  { label: "1 dic", values: [12.5, 4], texts: ["12,5 t", "4,0 t"] },
  { label: "2 dic", values: [null, 6], texts: ["—", "6,0 t"] },
  { label: "3 dic", values: [20, 0], texts: ["20,0 t", "0,0 t"] },
];

describe("TimeSeries", () => {
  test("it is a named image with a legend, and the same data as a table", () => {
    const html = renderToStaticMarkup(<TimeSeries title="Neto por día" series={["Recibido", "Despachado"]} points={POINTS} pointLabel="Día" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Neto por día"');
    expect(html).toContain("Recibido");
    expect(html).toContain("<th");
    expect(html).toContain(">Día<");
    expect(html).toContain("12,5 t");
    expect(html).toContain('aria-label="1 dic. Recibido: 12,5 t. Despachado: 4,0 t"');
    expect(html).toContain('stroke="var(--series-2)"');
    expect(html).not.toContain("NaN");
  });

  test("bars draw one mark per value and no line; a single series names only its figure", () => {
    const html = renderToStaticMarkup(<TimeSeries title="Operaciones" series={["Operaciones"]} points={POINTS.map((point) => ({ ...point, values: [point.values[1] ?? null], texts: [point.texts[1] ?? ""] }))} pointLabel="Día" kind="bars" />);
    expect(html.match(/class="chart-bar"/g)?.length).toBe(3);
    expect(html).not.toContain("<path");
    expect(html).toContain('aria-label="2 dic. 6,0 t"');
  });

  test("with no moments it says so and offers no table", () => {
    const html = renderToStaticMarkup(<TimeSeries title="Neto por día" series={["Recibido"]} points={[]} pointLabel="Día" empty="Sin operaciones en el período" />);
    expect(html).toContain("Sin operaciones en el período");
    expect(html).not.toContain("<details");
    expect(html).not.toContain("NaN");
  });
});
