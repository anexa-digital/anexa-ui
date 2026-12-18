import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LineEntryGrid } from "./line-entry-grid";
import { cellClass, headClass } from "./layout";
import { ShortcutBar } from "./shortcut-bar";

// What a finger gets is asked of the browser (`pointer: coarse`); rendered to text there is no browser, so these
// pin the desktop side of each touch adjustment: nothing moves for a mouse.

test("a disabled bar action stays a disabled button for a mouse, with its reason as the title", () => {
  const html = renderToStaticMarkup(<ShortcutBar label="Actions" actions={[{ keys: "f4", label: "Capture", run: () => undefined, disabled: true, reason: "No stable weight" }]} />);
  expect(html).toContain('disabled=""');
  expect(html).toContain('title="No stable weight"');
  expect(html).not.toContain('aria-disabled="');
  expect(html).not.toContain('role="status"');
});

test("the draft of a line grid has an add button that only a coarse pointer sees", () => {
  const html = renderToStaticMarkup(
    <LineEntryGrid label="Lines" rows={[]} columns={[{ id: "qty", header: "Qty", value: () => "", draft: true }]} rowKey={() => "x"} draft={{ values: {}, onChange: () => undefined, onSubmit: () => undefined }} />,
  );
  expect(html).toMatch(/<button[^>]*class="[^"]*hidden[^"]*pointer-coarse:block[^"]*"[^>]*>Agregar línea<\/button>/);
});

test("a read-only line grid has no add button", () => {
  const html = renderToStaticMarkup(
    <LineEntryGrid label="Lines" readOnly rows={[]} columns={[{ id: "qty", header: "Qty", value: () => "", draft: true }]} rowKey={() => "x"} draft={{ values: {}, onChange: () => undefined, onSubmit: () => undefined }} />,
  );
  expect(html).not.toContain("Agregar línea");
});

test("table cells keep their mouse padding and add a finger's only under a coarse pointer", () => {
  for (const name of [cellClass, headClass]) {
    expect(name).toContain("py-1.5");
    expect(name).toContain("pointer-coarse:py-2.5");
  }
});
