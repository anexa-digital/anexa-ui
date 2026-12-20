import { describe, expect, test } from "bun:test";
import { createSmartHelpEngine, isHelpHref, validateHelpCatalog } from "./engine";
import type { HelpCatalog } from "./types";

const catalog: HelpCatalog = {
  schemaVersion: 1, appId: "demo", appVersion: "1", locale: "es-CO", manualHref: "/manual",
  sections: [
    { id: "register", title: "Registrar pesaje", href: "/manual#register", keywords: ["peso bruto"], moduleId: "weighing", screenIds: ["register"] },
    { id: "correct", title: "Corregir pesaje", href: "/manual#correct", aliases: ["Me equivoqué registrando el peso"], excerpt: "Revisa el registro antes de corregir.", moduleId: "weighing" },
    { id: "admin", title: "Configuración reservada", href: "/manual#admin", audiences: ["admin"] },
  ],
};

describe("SmartHelp engine", () => {
  test("finds an exact alias regardless of accents and case", async () => {
    const r = await createSmartHelpEngine(catalog).search("ME EQUIVOQUE REGISTRANDO EL PESO");
    expect(r.results[0]?.sectionId).toBe("correct");
    expect(r.results[0]?.href).toBe("/manual#correct");
    expect(r.results[0]?.matchKind).toBe("lexical");
  });
  test("context suggests without inventing a match", async () => {
    const engine = createSmartHelpEngine(catalog);
    expect(engine.suggest({ screenId: "register" })[0]?.sectionId).toBe("register");
    expect((await engine.search("astronomía", { screenId: "register" })).status).toBe("no-match");
    expect((await engine.search("como que el")).status).toBe("no-match");
  });
  test("does not show a restricted section unless its audience is allowed", async () => {
    const engine = createSmartHelpEngine(catalog);
    expect((await engine.search("Configuración reservada")).results).toEqual([]);
    expect((await engine.search("Configuración reservada", { audiences: ["admin"] })).results[0]?.sectionId).toBe("admin");
    expect((await engine.search("registrar pesaje", { locale: "en" })).results).toEqual([]);
  });
  test("rejects unsafe links and duplicate IDs", () => {
    for (const href of ["https://other.test/a", "//other.test/a", "/%2fother.test/a", "/\\other.test/a", "javascript:alert(1)"]) {
      expect(isHelpHref(href)).toBe(false);
    }
    expect(isHelpHref("/manual/pesajes#registro")).toBe(true);
    expect(() => validateHelpCatalog({ ...catalog, sections: [...catalog.sections, catalog.sections[0]!] })).toThrow();
    expect(() => validateHelpCatalog({ ...catalog, sections: [{ id: "bad", title: "Bad", href: "//other.test" }] })).toThrow();
  });
  test("skips the optional semantic adapter when the lexical alias is exact", async () => {
    let calls = 0;
    const engine = createSmartHelpEngine(catalog, { semanticSearch: async () => { calls++; return []; } });
    await engine.search("Me equivoqué registrando el peso");
    expect(calls).toBe(0);
  });
  test("semantic adapter supplies eligible IDs only; duplicates and unknown IDs are discarded", async () => {
    const engine = createSmartHelpEngine(catalog, {
      semanticSearch: async ({ candidateIds }) => {
        expect(candidateIds).not.toContain("admin");
        return ["missing", "admin", "correct", "correct"];
      },
    });
    const r = await engine.search("quiero rectificar");
    expect(r.results.map((item) => item.sectionId)).toEqual(["correct"]);
    expect(r.results[0]?.href).toBe("/manual#correct");
  });
  test("fallback survives a failed or hung local adapter", async () => {
    const engine = createSmartHelpEngine(catalog, {
      semanticTimeoutMs: 100,
      semanticSearch: () => new Promise(() => {}),
    });
    const r = await engine.search("pesaje");
    expect(r.degraded).toBe(true);
    expect(r.status).toBe("ok");
    expect(r.results.length).toBeGreaterThan(0);
  });
  test("aborted requests never return old results", async () => {
    const controller = new AbortController();
    const engine = createSmartHelpEngine(catalog, { semanticSearch: () => new Promise(() => {}) });
    const pending = engine.search("rectificar", {}, controller.signal);
    controller.abort();
    expect((await pending).status).toBe("cancelled");
  });
});
