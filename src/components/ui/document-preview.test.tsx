import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { DocumentPreview, type PrintState } from "./document-preview";

const draw = (paper?: boolean, print?: PrintState) =>
  renderToStaticMarkup(<DocumentPreview title="Recibo 0042" src="/doc.pdf" paper={paper} print={print} />);

describe("DocumentPreview", () => {
  test("by default the document fills its frame, as it always did", () => {
    const html = draw();
    expect(html).toContain('<iframe title="Recibo 0042" src="/doc.pdf"');
    expect(html).not.toContain("doc-sheet");
    expect(html).not.toContain("doc-slot");
  });

  test("on paper the document comes out of a printer's slot onto a desk, still the same framed page", () => {
    const html = draw(true);
    expect(html).toContain("doc-desk");
    expect(html).toContain("doc-slot");
    expect(html).toMatch(/doc-sheet[^>]*><iframe title="Recibo 0042" src="\/doc.pdf"/);
  });

  test("the sheet moves only while it prints", () => {
    expect(draw(true, "printing")).toContain("paper-feed");
    for (const state of ["queued", "printed", "failed", "none"] as const) expect(draw(true, state)).not.toContain("paper-feed");
  });

  test("the print state is a word in both frames", () => {
    expect(draw(false, "failed")).toContain("No se imprimió");
    expect(draw(true, "failed")).toContain("No se imprimió");
  });

  test("the sheet is as wide as its paper: a page by default, the roll of a receipt printer when asked", () => {
    expect(draw(true)).toContain("max-w-[var(--sheet-page)]");
    const receipt = renderToStaticMarkup(<DocumentPreview title="Tiquete" src="/t.pdf" paper sheet="receipt" />);
    expect(receipt).toContain("max-w-[var(--sheet-receipt)]");
  });
});
