import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SmartHelpResults } from "./smart-help-results";

test("SmartHelp displays safe catalog links and escapes result text", () => {
  const html = renderToStaticMarkup(<SmartHelpResults results={[
    { sectionId: "safe", title: "<script>no</script>", href: "/manual#safe", matchKind: "lexical", breadcrumbs: ["Manual"], excerpt: "Contenido" },
    { sectionId: "unsafe", title: "Unsafe", href: "javascript:alert(1)", matchKind: "semantic", breadcrumbs: [] },
  ]} />);
  expect(html).toContain('href="/manual#safe"');
  expect(html).toContain("&lt;script&gt;");
  expect(html).not.toContain("javascript:");
  expect(html).not.toContain("Unsafe");
});
