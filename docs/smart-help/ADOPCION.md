# SmartHelp — adopción en cualquier aplicación de Anexa

**Estado:** primera entrega en `feat/smart-help`, todavía sin release. Implementa panel, búsqueda textual y enlaces verificados a un catálogo local. La inferencia semántica E5/ONNX, generación automática de índices y mediciones de rendimiento son la siguiente etapa; esta entrega no pretende ejecutarlas. No requiere GPU, modelo, CDN, base de datos ni backend de IA.

## Integración rápida (Bun, React y Anexa UI)

1. En desarrollo, vincular el checkout con `bun link` en el kit y `bun link @anexa/ui` en la app; también se puede instalar un commit revisado de la rama para una prueba aislada. No fijar una rama móvil en producción. Adoptar un tag publicado por el procedimiento habitual cuando esté disponible.
2. Mantener los peers, CSS y demás convenciones descritas en [ADOPCION.md](../ADOPCION.md). No copiar componentes del kit.
3. Crear el catálogo de secciones en el repositorio **de la aplicación**, no en el kit público. Definir sus rutas reales de documentación, en el mismo origen.
4. Montar un único proveedor, trigger y panel; el trigger y el drawer deben estar dentro de los providers del shell. La prop genérica `sidePanel` de `AppShell` ubica el panel junto a la pantalla, sin bloquear el contenido en escritorio.

```tsx
import { AppShell } from "@anexa/ui";
import {
  SmartHelpProvider, SmartHelpTrigger, SmartHelpDrawer,
  type HelpCatalog,
} from "@anexa/ui/smart-help";

const manual: HelpCatalog = {
  schemaVersion: 1,
  appId: "example",
  appVersion: "1.0.0",
  locale: "es-CO",
  manualHref: "/manual",
  sections: [
    {
      id: "records.search",
      title: "Buscar registros",
      href: "/manual#records-search",
      excerpt: "Escribe en el campo Buscar para filtrar la lista.",
      keywords: ["filtro", "buscar", "registro"],
      aliases: ["¿Cómo encuentro un registro?"],
      moduleId: "records",
      screenIds: ["records.list"],
      breadcrumbs: ["Manual", "Registros"],
    },
  ],
};

export function Shell() {
  // Leer estos IDs del router de la app, sin datos del registro actual.
  const context = { screenId: "records.list", moduleId: "records", locale: "es-CO" };
  return (
    <SmartHelpProvider catalog={manual} context={context}>
      <AppShell
        name="Ejemplo"
        right={<SmartHelpTrigger />}
        sidePanel={<SmartHelpDrawer />}
      >
        {/* pantalla o Outlet existente */}
      </AppShell>
    </SmartHelpProvider>
  );
}
```

El consumidor debe conservar sus props existentes (`sections`, menús, footer, acciones del encabezado, etc.). Agregar el trigger a las acciones actuales y el drawer al slot. Para una navegación SPA, pasar `onOpenArticle={(href) => /* navegar a la ruta y ancla real */}` a `SmartHelpDrawer`: el callback debe llevar efectivamente al enlace recibido. Sin callback, el enlace HTML funciona como navegación normal, también con modificadores y apertura en otra pestaña. No usar rutas ficticias.

El trigger registra el comando «Ayuda» en la paleta; `?` permanece reservado a la lista de atajos del kit. Opcionalmente asignar `shortcut` al trigger con una combinación compatible con `useShortcut` y libre en la aplicación. F1 puede estar reservado por el navegador: probarlo antes de habilitarlo.

## Manual y catálogo

Mantener manual Markdown como código donde sea viable; publicar desde el build de la app un manual HTML o una ruta propia con encabezados/anclas estables. En esta primera etapa el catálogo tipado se prepara en la aplicación o con sus herramientas de build existentes. **El indexador automático aún no existe.**

| Campo | Significado |
|---|---|
| schemaVersion | Debe ser 1. |
| appId, appVersion, locale | Identidad de la versión de la app compatible con el manual; se mantiene y verifica en la app. |
| manualHref | Ruta raíz relativa del índice del manual. |
| sections[].id | ID estable y único. |
| title, href | Título real y enlace a encabezado existente. Solo rutas locales comenzando por /. |
| excerpt, text | Extracto / texto documental auténtico para búsqueda. Nunca inventar procedimientos. |
| keywords, aliases | Palabras de la UI, códigos de error y paráfrasis naturales; sin datos reales del cliente. |
| moduleId, screenIds | ID sin secretos para ayuda contextual. |
| breadcrumbs | Jerarquía del documento. |
| audiences | Si se indica, la sección requiere una audiencia que coincida con el contexto. |

Mantener el catálogo inmutable y estable entre renders; evitar introducir referencias nuevas innecesarias. La ayuda textual se inicializa al abrirse. El engine filtra por locale y audiencia, pero **este filtro no es autorización**: excluir de los archivos entregados al navegador cualquier manual restringido. No usar información de cliente, orden, token, placa o credencial como contexto ni consulta de ejemplo.

La primera implementación admite catálogos de hasta 1.000 secciones y 1.000.000 de caracteres indexables como límites técnicos, no como garantía de rendimiento; usar catálogos pequeños y medir antes de aumentar. No registrar las preguntas ni enviarlas a terceros. El engine no realiza solicitudes de red.

## API pública opt-in

- `@anexa/ui/smart-help`: Provider, Trigger, Drawer, Panel, Results, contratos.
- `@anexa/ui/smart-help/core`: `createSmartHelpEngine`, `validateHelpCatalog`, `isHelpHref`, tipos; no React.
- `engine.suggest(context)`: secciones relevantes por pantalla/módulo.
- `engine.search(query, context, signal)`: respuestas con estados ok/no-match/cancelled, enlaces del catálogo.
- `HelpEngineOptions.semanticSearch`: punto de extensión **opcional y preparado para una etapa futura**. Es un callback que devuelve IDs ordenados de las secciones elegibles, no URLs ni texto. Solo implementar en un Worker local. El callback debe respetar AbortSignal; tras timeout el engine descarta el resultado y vuelve a texto, pero eso no termina por sí solo un cálculo bloqueado: el futuro adaptador debe disponer del Worker y aplicar watchdog.

La UI no depende de la implementación futura de IA. No hay import de SmartHelp ni del modelo en `@anexa/ui` raíz. No añadir dependencias obligatorias de IA en aplicaciones sin ayuda. Los nombres de API de la especificación general que no se encuentren en los exports **no están disponibles todavía**.

## Demo y validación de una aplicación

Ejecutar desde el kit, con Bun:

```sh
bun install
bun run typecheck
bun test
bun run playground
```

Abrir «Ayuda» en el playground. Probar «¿Cómo encuentro un registro?», «modo oscuro», «atajos» y una pregunta fuera del manual. Abrir los enlaces del manual ficticio, verificar que la ancla existe. Probar Escape, foco, teclado, pantallas angostas, skins, cambio de contexto y manual offline. La demo es léxica: no debe descargar modelos ni hacer fetch a terceros.

En cada aplicación consumidora comprobar también que la operación habitual sigue respondiendo, que el manual corresponde a la versión instalada y que cada ruta/ancla existe. Un catálogo sin coincidencia o con error no debe detener la aplicación.

## Próxima etapa (no implementada)

Leer la [especificación técnica completa](Anexa_SmartHelp_Especificacion_Tecnica_Codex.md) antes de continuar. Es el diseño objetivo: esta guía y el código de la rama describen lo que ya existe; validar las diferencias y adaptar los contratos pendientes sin recrear los componentes.

1. Spike Bun + Transformers.js + ONNX Runtime Web, E5 multilingüe pequeño q8, WASM CPU 1 hilo, Worker dedicado, HTTP LAN no seguro y sin SharedArrayBuffer obligatorio.
2. Indexador Markdown durante build, artefactos estáticos versionados (catálogo, índice léxico, vectores normalizados, mapa IDs, manual, Worker, tokenizer, WASM y modelo verificados). Prefijos E5 `query: ` / `passage: `; mismo encoder en build y runtime. Pin de commit, sha256, licencia y runtime; nada de pesos pesados en Git.
3. Integrar el adaptador semántico con búsqueda progresiva, abstención calibrada, cancelación efectiva mediante terminate, TTL y fallback.
4. Verificar aplicaciones con y sin ayuda, primera ejecución offline, versiones, CSP, pruebas browser, RAM y latencia en equipos reales de 4/8 GB. No publicar la semántica como lista hasta que las pruebas se hayan ejecutado.

El repo único, un paquete, browser-first y opt-in son decisiones de diseño. No crear nuevos repositorios, servidores de IA u otras librerías visuales. Para agentes, seguir [la skill de SmartHelp](../../skills/anexa-smart-help/SKILL.md).
