import type { HelpCatalog } from "../src/smart-help-core";

// The fictional playground manual is served from the same origin; no model or network calls.
export const playgroundHelp: HelpCatalog = {
  schemaVersion: 1, appId: "playground", appVersion: "demo", locale: "es-CO",
  manualHref: "/smart-help-manual.html",
  sections: [
    { id: "search", title: "Buscar registros", href: "/smart-help-manual.html#search",
      excerpt: "En una grilla, escribe en el campo de búsqueda para filtrar los registros.",
      moduleId: "playground", keywords: ["filtro", "búsqueda"], aliases: ["¿Cómo encuentro un registro?"], breadcrumbs: ["Manual", "Navegación"] },
    { id: "theme", title: "Cambiar apariencia", href: "/smart-help-manual.html#theme",
      excerpt: "Abre el selector de tema del encabezado y elige un skin, modo o densidad.",
      moduleId: "playground", keywords: ["tema", "skin", "modo oscuro"], aliases: ["Quiero cambiar el color de la aplicación"], breadcrumbs: ["Manual", "Preferencias"] },
    { id: "keys", title: "Consultar atajos de teclado", href: "/smart-help-manual.html#keys",
      excerpt: "La tecla ? abre la lista de atajos disponibles. La paleta se abre con Ctrl/⌘ K.",
      moduleId: "playground", keywords: ["atajos", "teclado", "comandos"], breadcrumbs: ["Manual", "Navegación"] },
  ],
};
