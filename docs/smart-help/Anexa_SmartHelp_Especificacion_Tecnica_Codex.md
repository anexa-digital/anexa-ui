# Anexa SmartHelp — Diseño y especificación técnica de implementación

**Proyecto:** Anexa Digital · Anexa UI  
**Repositorio único:** [anexa-digital/anexa-ui](https://github.com/anexa-digital/anexa-ui)  
**Paquete existente:** `@anexa/ui`  
**Submódulo nuevo:** `@anexa/ui/smart-help`  
**Primera aplicación candidata:** OmniTrax  
**Fecha:** 19 de diciembre de 2026  
**Estado:** especificación propuesta para ejecución por Codex; todavía no implementada ni probada.

---

## 0. Instrucciones de trabajo para Codex

Implementar SmartHelp en el repositorio existente, **sin crear otro repositorio, monorepo, paquete npm independiente, servicio de backend ni API de IA**. El motor será una funcionalidad opcional de Anexa UI, aislada internamente de React, que pueda resolver preguntas sobre la operación de cualquier aplicación empresarial y recomendar secciones verificables de su manual.

Antes de editar:

1. Inspeccionar la rama y el estado Git; no sobrescribir cambios locales. Leer `AGENTS.md` si existe, `CLAUDE.md`, `README.md`, `docs/ADOPCION.md`, `docs/DISENO.md`, `skills/anexa-ui/SKILL.md`, `package.json`, `bunfig.toml`, `src/index.ts`, el playground y el código de los componentes existentes que se reutilizarán.
2. Confirmar la versión actual de Bun, el esquema de build de una aplicación consumidora y la convención de nombres. La revisión previa del repositorio encontró `@anexa/ui` 0.16.1 en master; ese número es una referencia histórica, no una versión que deba imponerse si el código ha cambiado.
3. Ejecutar las pruebas y el typecheck actuales; registrar fallos preexistentes y no introducir regresiones.
4. Implementar en etapas revisables, comenzando con una prueba de concepto técnica de Bun + Worker + WASM. No presentar una maqueta con resultados simulados como implementación funcional.
5. Mantener el estilo existente: TypeScript/TSX, nombres y comentarios técnicos en inglés, textos visibles por `t()`, tokens de tema, Bun, TanStack cuando sea pertinente, pruebas co-localizadas. No introducir Vite, npm, Node como runtime obligatorio, Python, Ollama, LangChain, base vectorial ni frameworks visuales alternos.
6. No publicar tags, hacer push, desplegar, modificar aplicaciones consumidoras reales ni introducir manuales privados sin autorización explícita. Preparar el código, documentación, pruebas, demostración y borrador de changelog; proponer el número de versión apropiado según el estado real del repositorio.

**Resultado esperado:** un módulo estable, genérico y opt-in, con manual de demostración ficticio, indexador reproducible, búsqueda léxica y semántica en navegador, integración con el kit y evidencia de compatibilidad/rendimiento. Si una incompatibilidad impide algún requisito, documentarla, aportar una reproducción mínima y mantener operativa la búsqueda léxica; no declarar finalizada la capacidad semántica hasta resolverla.

## 1. Propósito y alcance

### 1.1 Problema

Los usuarios operativos de las aplicaciones de Anexa suelen preguntar cómo realizar acciones, corregir errores o encontrar funcionalidades. El soporte humano no debería tener que resolver repetidamente preguntas ya cubiertas por un manual de usuario.

### 1.2 Solución

Un asistente local de documentación que recibe texto en lenguaje natural (inicialmente español de Colombia), conoce el contexto de pantalla y devuelve hasta tres enlaces a secciones relevantes del manual vigente.

Ejemplo ficticio en un sistema de pesaje:

- Pregunta: «Me equivoqué al registrar el peso del camión, ¿qué hago?».
- Resultado: «Corregir un pesaje» — Manual, capítulo Pesajes.
- Resultado secundario, cuando corresponda: «Realizar un repesaje».
- Acción: abrir directamente el artículo y su encabezado/ancla, sin salir innecesariamente de la aplicación.
- Si no existe una coincidencia suficientemente fiable: comunicarlo y ofrecer buscar en el manual completo.

El asistente **no ejecuta acciones de negocio, no modifica datos, no genera procedimientos ni responde con conocimientos ajenos al manual**. La IA realiza recuperación semántica, no generación de texto.

### 1.3 Objetivos

- Un mismo componente para todos los productos de Anexa que utilicen el kit.
- Browser-first y CPU-first: ningún requisito de GPU, WebGPU, servicio remoto o servidor de inferencia.
- Offline-first: la ayuda funciona sin Internet cuando los recursos de su versión están instalados localmente o han sido aprovisionados.
- Carga diferida y configurable: aplicaciones sin SmartHelp no cargan su código pesado, modelos ni WASM.
- Búsqueda híbrida progresiva; respuestas rápidas por texto cuando sean suficientes.
- Aislamiento de CPU del hilo de UI mediante un Web Worker dedicado.
- Tolerancia a falta de memoria, archivos dañados, timeout, navegador incompatible y cache indisponible.
- Documentación mantenida como código, versionada con cada aplicación e indexada en build.
- Manual con enlaces estables, navegación por contenidos y contexto.
- Integración visual coherente con los siete skins y modos existentes, accesible por teclado y en móvil.
- Ninguna salida automática a terceros ni coste por consumo de API.

### 1.4 Fuera del alcance de V1

- ChatGPT local, LLM generativo, RAG generativo, conversación con memoria semántica, agentes o llamadas a herramientas.
- Fine-tuning o entrenamiento de modelos por aplicación.
- Indexar documentos arbitrarios subidos en tiempo de ejecución, PDF escaneados, OCR o fuentes de Internet.
- Backend de ayuda, base de datos vectorial, sincronización de índices entre clientes, telemetría central.
- Tutoriales guiados con control de interfaz, generación automática del manual y soporte conversacional con escalamiento automático.
- Compartir una instancia de IA entre distintos orígenes o aplicaciones. Podrá estudiarse luego, sin comprometer V1.

## 2. Decisiones de arquitectura (ADR)

| ID | Decisión | Motivación y consecuencias |
|---|---|---|
| ADR-01 | Un repositorio y paquete: `anexa-ui`, `@anexa/ui` | Una única gestión de versiones, tags, documentación y CI; aceptar ciclo de publicación común. |
| ADR-02 | Subpath `@anexa/ui/smart-help` | La exportación raíz permanece ligera. Separar también el punto de entrada de tooling y el del motor headless. |
| ADR-03 | Motor TypeScript independiente de React | UI reemplazable; pruebas unitarias sencillas; reutilización en otro framework posible sin nuevo repo. |
| ADR-04 | Inferencia del usuario en un Worker de navegador | Evita inferencia en el hilo principal. Un Worker no garantiza aislamiento de RAM ni de CPU del resto del sistema. |
| ADR-05 | ONNX Runtime Web vía Transformers.js, WASM de un hilo | CPU sin GPU, sin requisito de cross-origin isolation ni SharedArrayBuffer. No usar WebGPU como ruta obligatoria. |
| ADR-06 | E5-small multilingüe cuantizado a 8 bits | Adecuado como candidato para preguntas en español; selección de variante exacta condicionada a benchmark. No usar un LLM. |
| ADR-07 | Índice precalculado durante build | La estación operativa calcula embeddings de preguntas, no de capítulos completos. |
| ADR-08 | Búsqueda léxica primero, semántica si hace falta | Menor coste habitual; si falla IA, sigue operativo el manual y la búsqueda tradicional. |
| ADR-09 | Artefactos estáticos, versionados y del mismo origen | No depender de CDN/Hugging Face en ejecución. En local, el HTTP server existente sirve archivos; no es un backend de IA. |
| ADR-10 | Modelo fuera del repositorio Git | Pesos y WASM se obtienen en build, verificando versiones y hashes; evitar Git inflado, binarios duplicados y descargas implícitas. |
| ADR-11 | Activación explícita por aplicación | No instalar dependencias pesadas necesariamente en todas las apps; no hacer re-export del motor desde el barrel raíz. |
| ADR-12 | Sin persistencia de preguntas por defecto | Privacidad empresarial, sin historial de datos sensibles. |
| ADR-13 | Manual como fuente de verdad | Resultados siempre vinculados al artículo original, enlaces seguros y ningún procedimiento inventado. |
| ADR-14 | Componentes y convenios existentes | No crear un segundo sistema de diseño; reaprovechar el kit. |

## 3. Arquitectura de referencia

```mermaid
flowchart TD
    A[Aplicación consumidora: AppShell] --> B[SmartHelp UI opt-in]
    B --> C[SmartHelp client / motor headless]
    C --> D[Índice léxico y catálogo local]
    D --> E{Coincidencia suficiente?}
    E -->|Sí| H[Resultados: secciones y enlaces]
    E -->|No| F[Worker dedicado, creado bajo demanda]
    F --> G[Transformers.js + ONNX WASM CPU]
    G --> I[Vector normalizado de consulta]
    I --> J[Índice vectorial precalculado + ranking]
    J --> H
    F -->|Fallo / timeout| D
    H --> K[Visor Markdown o ruta del manual]
    L[Markdown y configuración de cada aplicación] --> M[Indexador Bun / CI]
    M --> D
    M --> J
    M --> K
    N[Modelo y runtime verificados en build] --> G
```

El flujo de consultas y ranking debe quedar fuera de React. La búsqueda léxica sobre manuales pequeños puede ser instantánea en un motor ligero, siempre dentro del presupuesto de UI; si el tamaño supera dicho presupuesto, ejecutar también esa búsqueda en el Worker ligero, **sin importar el runtime de IA**. El Worker solo inicializa Transformers.js después de una solicitud semántica.

No se necesita infraestructura nueva de inferencia, pero sí un proceso fiable para construir y servir los recursos estáticos.

### 3.1 Flujo del usuario

1. Abre Ayuda desde un botón del shell, un comando o el atajo configurado.
2. Se carga el catálogo de ayuda de esa aplicación/versión si aún no está disponible. Se muestran accesos sugeridos por pantalla y búsqueda, sin inicializar IA.
3. Escribe una pregunta y la envía. No inferir en cada pulsación; puede existir autocompletado léxico con debounce.
4. Se normaliza y valida entrada. Se filtra por idioma, disponibilidad documental y contexto autorizado.
5. Se realiza búsqueda textual. Si hay coincidencia fuerte y suficiente margen frente a otras, devolver resultados.
6. Si es ambigua, activar el Worker semántico y responder con resultados fusionados. Mostrar progreso de inicialización sin congelar la interfaz; permitir abandonar la consulta.
7. Abrir el enlace solicitado, respetar navegación, foco y scroll. Mantener la pantalla operativa intacta.
8. Liberar el Worker y memoria cuando se desmonte el proveedor, se cierre la ayuda transcurrido el TTL o se desactive el modo IA.

## 4. Estructura de código

Estructura orientativa, ajustable a convenciones reales. Usar nombres de archivo en kebab-case como los componentes actuales. No introducir un workspace de paquetes si una subruta basta.

```text
anexa-ui/
├── src/
│   ├── index.ts                         # API raíz, sin imports de IA
│   ├── smart-help.ts                    # API opt-in UI
│   ├── smart-help-core.ts               # API opt-in headless
│   ├── smart-help-build.ts              # API de build (solo Bun, nunca browser)
│   ├── components/
│   │   └── smart-help/
│   │       ├── smart-help.tsx
│   │       ├── smart-help-provider.tsx
│   │       ├── smart-help-trigger.tsx
│   │       ├── smart-help-drawer.tsx
│   │       ├── smart-help-results.tsx
│   │       ├── smart-help-viewer.tsx
│   │       └── smart-help.test.tsx
│   ├── lib/
│   │   └── smart-help/
│   │       ├── types.ts
│   │       ├── manifest.ts
│   │       ├── lexical.ts
│   │       ├── rank.ts
│   │       ├── engine.ts
│   │       ├── worker-client.ts
│   │       ├── worker-protocol.ts
│   │       ├── search.worker.ts
│   │       ├── embeddings.ts          # import dinámico, solo dentro del Worker
│   │       ├── cache.ts
│   │       ├── diagnostics.ts
│   │       └── *.test.ts
│   ├── tools/
│   │   └── smart-help/
│   │       ├── build.ts
│   │       ├── markdown.ts
│   │       ├── index.ts
│   │       ├── assets.ts
│   │       ├── model-lock.json
│   │       └── *.test.ts
│   ├── i18n/
│   │   └── es-CO.ts                    # help.* (ajustar al sistema de claves)
│   └── styles/                         # tokens y estilos del kit
├── playground/
│   └── ...                             # Demo con manual ficticio y casos de fallo
├── docs/
│   ├── ADOPCION.md
│   └── smart-help/
│       ├── README.md
│       ├── authoring.md
│       └── troubleshooting.md
├── skills/anexa-ui/SKILL.md             # añadir método de adopción cuando corresponda
├── package.json
├── bun.lock
└── CHANGELOG.md
```

La herramienta de build que se distribuya debe encontrarse bajo `src/` o incluirse explícitamente en `files`. El repositorio ya distribuye código fuente y Bun lo compila en cada aplicación. No separar artificialmente directorios que añadan complejidad sin ventaja.

### 4.1 Componentes existentes a reutilizar

Revisar firmas reales de los siguientes exports antes de implementar; no presuponer props o comportamiento que no existan:

| Export existente | Aplicación en SmartHelp |
|---|---|
| `AppShell` | Punto de integración global mediante slot existente; evitar cambiar todas las pantallas. |
| `Drawer` | Panel de ayuda lateral; respetar gestión de foco, cierres y layout. |
| `MarkdownView`, `parseMarkdown` | Visualizar manual; comprobar soporte de enlaces, headings, anclas y seguridad. |
| `ConversationView` | Opcional para presentar preguntas y resultados si encaja sin sobrecargar el diseño. |
| `CommandPalette`, `useCommands` | Registrar comando «Ayuda». |
| `useShortcut`, `KeyHint` | Atajo configurable y visible. F1 puede estar reservado por el navegador. |
| `TreeView` | Navegación por contenidos si ya satisface necesidades. |
| `fuzzyScore`, `fuzzyFilter` | Evaluar para coincidencias de términos; ampliar búsqueda de documentos solo si el benchmark lo exige. |
| `Icon`, `Button` o controles del kit, `Skeleton`, `EmptyState`, `ProgressBar`, `LoadError` | Estados visuales y acciones consistentes. |
| `t()` | Todas las cadenas de UI mediante claves de traducción. |

Preferir dependencias existentes. Para búsqueda léxica avanzada, MiniSearch es candidato si mejora mediblemente recall/latencia frente a las utilidades actuales. Si se incorpora, fijar versión y evitar incluirlo globalmente en el bundle raíz.

### 4.2 Exportaciones y dependencias

Agregar, conservando todos los exports y campos actuales:

```json
{
  "exports": {
    ".": "./src/index.ts",
    "./charts": "./src/charts.ts",
    "./smart-help": "./src/smart-help.ts",
    "./smart-help/core": "./src/smart-help-core.ts",
    "./smart-help/build": "./src/smart-help-build.ts",
    "./styles.css": "./src/styles/index.css",
    "./package.json": "./package.json"
  }
}
```

No exportar automáticamente `smart-help` desde `src/index.ts`. El entrypoint de UI puede exportar contratos y componentes; el core no importa React/TSX; el build no forma parte de ninguno de los dos grafos browser. Los nombres son contratos propuestos, no APIs ya implementadas.

**Dependencias opt-in:** valorar `@huggingface/transformers` como peer opcional mediante `peerDependenciesMeta` (y devDependency del kit para pruebas), instalándolo explícitamente en las aplicaciones que activen el modo semántico. No añadir una dependencia ONNX duplicada si Transformers.js ya resuelve la versión compatible. El runtime de build puede requerir dependencias específicas; mantenerlas opt-in o de desarrollo y comprobar que el consumidor efectivamente las resuelve. No confundir «lazy import» con «instalación opcional»: una importación dinámica con literal puede ser resuelta por Bun en build incluso si nunca se ejecuta. El grafo léxico no debe importar el adaptador ONNX; el Worker semántico se construye como entrada separada únicamente cuando se solicita esa capacidad.

Validar en dos consumidores ficticios: (A) una app que instala solo el kit y usa el shell sin ayuda ni dependencias pesadas; (B) una app que activa ayuda, añade dependencias fijadas y empaqueta recursos semánticos. Si el diseño del peer no funciona al instalar por Git con Bun, corregir la estrategia sin crear otro repositorio.

## 5. API pública propuesta

La API debe ofrecer una integración sencilla por defecto y composición para casos especiales. El contrato final deberá tiparse, documentarse y probarse; no exponer internals de ONNX.

```ts
export type HelpSearchMode = "lexical" | "auto" | "semantic";

export interface HelpContext {
  screenId?: string;            // ID estable: no URL con parámetros privados
  moduleId?: string;
  locale?: string;
  // Si se usan audiencias, solo IDs habilitados; no objetos del usuario.
  audiences?: readonly string[];
}

export interface SmartHelpConfig {
  manifestUrl: string;           // relativo o URL absoluta del mismo origen
  appId: string;
  appVersion: string;
  locale?: string;               // es-CO por defecto en V1
  mode?: HelpSearchMode;         // auto por defecto
  maxResults?: number;           // 3; validar un límite máximo
  semanticTimeoutMs?: number;    // inferencia caliente, default 5_000
  initTimeoutMs?: number;         // inicialización fría, default provisional 30_000
  idleTimeoutMs?: number;         // 300_000
  maxQueryChars?: number;         // 300
  shortcut?: string | false;
  enabled?: boolean;
}

export interface HelpResult {
  sectionId: string;
  documentId: string;
  title: string;
  excerpt?: string;              // extracto del manual, no generado por IA
  breadcrumb: readonly string[];
  href: string;                  // validado y procedente del catálogo
  matchKind: "lexical" | "semantic" | "hybrid";
  score: number;                 // interno; no representa probabilidad
}

export interface HelpSearchResponse {
  requestId: string;
  status: "ok" | "no-match" | "unavailable" | "cancelled";
  modeUsed: "lexical" | "semantic" | "hybrid";
  results: readonly HelpResult[];
  degraded?: boolean;
  reason?: "timeout" | "assets-unavailable" | "unsupported" |
           "model-error" | "index-mismatch";
}

export interface SmartHelpEngine {
  search(query: string, context?: HelpContext,
         options?: { signal?: AbortSignal }): Promise<HelpSearchResponse>;
  suggest(context?: HelpContext): Promise<readonly HelpResult[]>;
  dispose(): void;
}
```

Diseñar API mínima `createSmartHelpEngine(config)`, con inyección de fetch, Worker factory o embedder falso exclusivamente para test. El core debe ser utilizable sin React. Normalizar/validar datos en cada frontera; `dispose()` idempotente, rechazar o resolver búsquedas pendientes de forma controlada.

### 5.1 Adopción en la aplicación

Ejemplo conceptual; ajustar a firmas de AppShell y a cómo se configura el router en el repositorio.

```tsx
import { AppShell } from "@anexa/ui";
import { SmartHelp } from "@anexa/ui/smart-help";

function ApplicationShell() {
  return (
    <AppShell
      /* ...propiedades existentes... */
      right={
        <>
          <SmartHelp
            config={{
              appId: "example-app",
              appVersion: APP_VERSION,
              manifestUrl: "/help/manifest.json",
              locale: "es-CO",
              mode: "auto",
            }}
            context={{ screenId: "weighing.register", moduleId: "weighing" }}
          />
          {/* ...acciones del usuario... */}
        </>
      }
    />
  );
}
```

Mantener una sola instancia estable del engine por aplicación/pestaña y manifiesto. No recrear el Worker al cambiar de ruta ni por cada render. Memorizar configuración estable; actualizar contexto por mensaje. React Strict Mode debe tolerar montaje/desmontaje doble, evitar fuga de Workers y resolver promesas al cancelar.

Ofrecer opcionalmente `SmartHelpProvider` + `SmartHelpTrigger` + `SmartHelpDrawer` para layouts composables; el consumidor no necesita estas piezas si usa la integración simple. Permitir `onOpenArticle` o adaptador de navegación configurable; nunca asumir un router específico en el core. Implementar documentación de las dos formas de integración, sin requerir cambios en el backend.

## 6. Contrato de documentación por aplicación

Cada producto mantiene su propio manual. **El repositorio público de Anexa UI contiene únicamente código genérico y un manual de ejemplo ficticio**: nada de usuarios, procesos privados, nombres de clientes, URLs internas ni secretos.

```text
example-app/
├── docs/
│   └── manual/
│       └── es-CO/
│           ├── getting-started.md
│           ├── weighing/
│           │   ├── register.md
│           │   └── corrections.md
│           └── troubleshooting.md
├── smart-help.config.ts
├── scripts/build-help.ts
└── public/help/                # generado; no editar manualmente
```

Usar Markdown con front matter validado. Separar procedimientos por artículo o por encabezados bien definidos.

```markdown
---
id: weighing.correct
title: Corregir un pesaje
locale: es-CO
module: weighing
screens:
  - weighing.register
  - weighing.history
keywords:
  - rectificar peso
  - corregir peso
  - repesar
aliases:
  - Me equivoqué registrando el peso
  - ¿Cómo cambio un peso registrado?
  - El peso quedó mal
audiences:
  - operator
  - supervisor
---

# Corregir un pesaje

Descripción breve de cuándo utilizar este procedimiento.

## Requisitos {#requirements}

Contenido mantenido por la aplicación propietaria del manual.

## Procedimiento {#procedure}

Pasos verificados por el responsable del producto.

## Consultas relacionadas {#related}

Vínculos a otras secciones existentes.
```

La sintaxis de ancla explícita `{#id}` es una propuesta del contrato del indexador: si el MarkdownView/parser existente no la reconoce, implementarla con una transformación segura y común para índice y visor. No generar IDs usando textos traducidos sin control; preferir IDs permanentes. No reutilizar un ID de artículo para otro procedimiento.

### 6.1 Reglas de autoría

- IDs únicos y estables, rutas relativas, idioma explícito, títulos descriptivos y textos concisos.
- Incluir sinónimos naturales y preguntas reales anonimizadas. Indicar términos exactos de UI, nombres de botón y códigos de error.
- Documentar cada procedimiento que pueda encontrar el usuario, incluidos requisitos y restricciones.
- Secciones con sentido propio. Mantener títulos y breadcrumbs en cada fragmento para conservar contexto.
- No usar Markdown arbitrario con HTML activo, contenido remoto ni datos de operación privados.
- No copiar manuales de clientes al repositorio del kit. La sección debe actualizarse junto a cambios funcionales.
- Audiencias son metadatos de visibilidad, no autorización. Los documentos confidenciales deben excluirse del artefacto que recibe un usuario no autorizado o entregarse mediante autorización del servidor existente.
- Permitir imágenes locales opcionales en manuales: rutas verificadas, tamaños moderados; no indexar binarios.
- Validar automáticamente enlaces internos, anclas inexistentes, IDs duplicados, locales no declarados, front matter desconocido/malformado, límites de tamaño y referencias fuera del directorio.

## 7. Artefactos e indexación

### 7.1 Layout de recursos generados

```text
public/help/
├── manifest.json                   # puntero publicado atómicamente
└── <artifact-set-id>/               # inmutable, fingerprint del contenido
    ├── catalog.json
    ├── lexical.json
    ├── vectors.f32                 # únicamente modo semántico
    ├── row-map.json
    ├── manual/...
    ├── workers/
    │   └── search.worker.js
    ├── runtime/...
    ├── models/
    │   └── Xenova/multilingual-e5-small/
    │       ├── config.json
    │       ├── tokenizer.json
    │       ├── tokenizer_config.json
    │       └── onnx/model_quantized.onnx
    └── notices/...
```

El nombre exacto y conjunto de recursos se determina del runtime y modelo fijados. Si la variante medida selecciona `model_uint8.onnx`, ajustar el lock y configuración de inferencia; copiar solo lo necesario. Mantener los WASM y archivos JS/MJS requeridos por la versión exacta del runtime, no asumir nombres históricos.

### 7.2 Manifiesto de ejemplo

```json
{
  "schemaVersion": 1,
  "appId": "example-app",
  "appVersion": "1.0.0",
  "artifactSetId": "example-release-fingerprint",
  "locale": "es-CO",
  "baseUrl": "./example-release-fingerprint/",
  "catalog": "catalog.json",
  "lexicalIndex": "lexical.json",
  "semantic": {
    "worker": "workers/search.worker.js",
    "vectors": "vectors.f32",
    "rowMap": "row-map.json",
    "dimensions": 384,
    "dtype": "float32-le",
    "normalized": true,
    "modelId": "Xenova/multilingual-e5-small",
    "modelRevision": "<PINNED_COMMIT>",
    "modelFile": "onnx/model_quantized.onnx",
    "modelSha256": "<SHA256>",
    "modelBaseUrl": "models/",
    "wasmBaseUrl": "runtime/",
    "pooling": "mean",
    "queryPrefix": "query: ",
    "passagePrefix": "passage: ",
    "tokenLimit": 256,
    "encoderFingerprint": "<HASH_OF_ENCODER_CONTRACT>"
  },
  "files": [
    {
      "path": "catalog.json",
      "bytes": 123,
      "sha256": "<SHA256>"
    }
  ]
}
```

Valores de ejemplo, no hashes ni release IDs reales. Un manifiesto léxico omite `semantic`. El generador escribe tamaños, hashes y todas las entradas que contienen recursos reales. No permitir rutas absolutas inesperadas, traversal, URL externa ni referencias que salgan de la base validada. Si el manifiesto indica otra aplicación o versión incompatible, no mezclar recursos; mostrar diagnóstico y alternativa segura. Permitir política explícita de compatibilidad de versión de app si se define posteriormente; por defecto exigir coincidencia.

### 7.3 Catálogo, fragmentos y vectores

- Catálogo JSON: IDs de documento y sección, título, breadcrumbs, idioma, módulo, pantallas, audiencias, extracto y href. Puede incluir índice de navegación y alias.
- División determinista por encabezado; conservar artículos que caben en una entrada y dividir secciones largas por párrafos/frases sin cortar procedimientos arbitrariamente. Todos los fragmentos de una sección apuntan al mismo destino.
- Modelo E5: cada pasaje incluye prefijo `passage: `, título, breadcrumb y contenido. Las consultas usan `query: ` incluso en español. Usar mean pooling con attention mask y normalización L2; respetar max tokens reales del tokenizer. No separar por caracteres como sustituto del límite de tokens.
- Propuesta: fragmentos semánticos de hasta aproximadamente 200–230 tokens de texto útil, con un solapamiento moderado (p. ej., 30 tokens) y límite efectivo de 256 tokens incluyendo prefijo/contexto. Si el benchmark exige más, cambiar explícitamente el contrato.
- Una fila `Float32` de 384 dimensiones por fragmento. `row-map.json` mapea fila a ID estable; almacenar los vectores contiguos en binario little-endian. Detectar NaN, infinito, vectores vacíos, norma anómala y tamaño inconsistente.
- Para 1.000 fragmentos: 1.000 × 384 × 4 = 1.536.000 bytes, ~1,46 MiB de vectores sin metadatos. No confundir secciones y fragmentos; una sección puede originar varias filas.
- Validar dimensionalidad, esquema, fingerprint del encoder, orden y cantidad antes de consultar. Índices incompletos o incompatibles deben caer a búsqueda léxica.
- Pooling, prefijos, tokenizer, revisión, cuantización, runtime, longitud y normalización deben coincidir entre el indexador y el navegador. Probar paridad numérica (tolerancia definida por pruebas) y equivalencia de top-k.

### 7.4 Modelo y dependencias fijadas

Modelo base: [intfloat/multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small). Candidato compatible con Transformers.js: [Xenova/multilingual-e5-small](https://huggingface.co/Xenova/multilingual-e5-small). Su repositorio ofrece variantes ONNX de 8 bits de unos 118 MB, incluyendo `model_quantized.onnx` y `model_uint8.onnx`. Comparar al menos estas dos si la API seleccionada lo permite; elegir una sola en producción (preferencia inicial q8, con evaluación de uint8) y no descargar ambas en runtime.

- Verificar licencia del modelo original (MIT indicada por su ficha), derechos y avisos de la conversión ONNX, runtime, tokenizer y dependencias transitivas antes de distribuir. Incluir avisos requeridos en artefactos.
- Lock de modelo en JSON con repositorio, commit completo, nombre de archivo, SHA-256, tamaño exacto, licencias y lista del tokenizer/config/runtime. No usar `main`, versiones flotantes o rutas de CDN en producción.
- El import de Transformers.js debe resolverse por la versión fija validada con Bun; la API de selección de dtype puede variar. Consultar documentación y tipos instalados y comprobar mediante prueba cuál archivo ONNX se abre.
- Seleccionar un único modelo para V1; no soportar un catálogo complejo de modelos, ni escoger dinamicamente GPU.
- No guardar modelos ni generated assets en Git. El generador descarga de origen aprobado en build o lee de cache/artefacto local verificado. Evitar re-descarga con hash y cache en CI. Si no hay red durante un build, debe existir un modo exclusivamente local, con fallo claro ante recursos faltantes y sin bajar automáticamente de calidad.

## 8. Construcción e integración con Bun

### 8.1 Tooling compartido

Proveer una función/CLI de build documentada, ejecutable desde una app consumidora. Propuesta:

```ts
// scripts/build-help.ts, en la aplicación consumidora
import { buildSmartHelp } from "@anexa/ui/smart-help/build";

await buildSmartHelp({
  appId: "example-app",
  appVersion: process.env.APP_VERSION ?? "1.0.0",
  sources: ["docs/manual/es-CO"],
  locale: "es-CO",
  outDir: "public/help",
  mode: "hybrid",              // o "lexical"
  assetsMode: "local-only",     // CI aprovisionada; "fetch" explícito en preparación
});
```

El build de la app ejecutaría `bun run scripts/build-help.ts` antes de compilar/copiar los recursos del frontend. La configuración de versión no debe depender de credenciales ni incluir secretos.

El generador deberá:

1. Cargar configuración y validar las fuentes.
2. Procesar Markdown y resolver URLs estables; preservar fuentes originales necesarias para el visor y sus recursos locales.
3. Generar catálogo y estructura léxica.
4. Preparar modelo/runtime desde lock y verificar integridad (solo modo hybrid).
5. Generar embeddings, reutilizando cache por hash de contenido + encoder; no recalcular documentos sin cambios.
6. Escribir vectores, mapa, catálogo y manual a staging temporal y validar.
7. Construir Worker como entrada de navegador (no suponer que Bun bundlea automáticamente la URL de un Worker). Resolver su fuente real desde el paquete instalado, usar `Bun.build({ entrypoints: [workerEntry], target: "browser", format: "esm", ... })` o mecanismo equivalente probado. Copiar output, chunks y WASM/factory coincidentes sin rutas rotas.
8. Publicar el directorio inmutable y escribir manifiesto puntero al final de manera atómica; no dejar artefactos parcialmente válidos. Limpiar versiones solo fuera del uso activo.
9. Emitir resumen: documentos, secciones, fragmentos, tamaños, tiempos, versión del encoder, errores/advertencias de enlaces y archivos. Build no puede indicar éxito con un índice semántico incompleto.

### 8.2 Spike obligatorio de compatibilidad

No asumir que las APIs de Transformers.js diseñadas para Node y el backend nativo ONNX (posibles bindings) funcionen directamente en Bun. En Fase 0 probar:

- Instalación por tag de Anexa UI + peer de IA como lo haría un consumidor.
- Build separado de Worker con `target: "browser"`; carga real de modelo/tokenizer/WASM en Chrome/Edge y Firefox; sin imports nativos Node en el bundle navegador.
- Indexación de exactamente el mismo encoder y dtype mediante tooling invocado con Bun. Si no es viable en Bun nativo, usar un navegador headless controlado desde un script Bun para generar embeddings con el mismo worker y recursos locales (validar la ejecución de la herramienta elegida con Bun). No introducir Node/Python de forma silenciosa. Si ninguna ruta funciona conforme al repo, reportar bloqueo y alternativa para aprobación antes de alterar el stack.
- Recursos servidos por HTTP local y HTTPS; comprobar MIME de JS y WASM, rutas versionadas, imports relativos y CSP. No exigir COOP/COEP ni certificados locales para el modo base.
- Generación de índices en un consumidor de ejemplo, no solo en la raíz del kit.

### 8.3 Distribución sin Internet

**Instalación local (OmniTrax/edge):** el instalador/build incluye los recursos necesarios. Servirlos desde el mismo origen del frontend existente, por ejemplo el servidor local de la aplicación. Incluso un primer uso con Internet bloqueado debe poder abrir el manual y ejecutar inferencia si el entorno lo soporta.

**SaaS:** publicar artefactos como estáticos del mismo origen y cachearlos; un usuario puede necesitar transferir el modelo desde el servidor de la propia aplicación la primera vez (sin inferencia remota). Una app cloud que nunca se ha cargado y no tiene recursos instalados/cacheados no puede funcionar offline por arte de magia. Para PWA, aprovechar su estrategia existente solo si está disponible; no introducir Service Worker obligatorio para SmartHelp.

**HTTP LAN no seguro:** no basar la ruta obligatoria en Cache Storage API, Service Workers, WebGPU ni SharedArrayBuffer, que pueden depender de contexto seguro/aislamiento. En vez de ello servir los archivos desde el edge y aprovechar cache HTTP; ante APIs opcionales ausentes, continuar sin cache especializado. Probar conexión LAN real, no solo localhost (que los navegadores pueden considerar origen confiable).

## 9. Motor de recuperación

### 9.1 Entrada y normalización

- Recortar espacios, colapsar whitespace, limitar a 300 caracteres por defecto y rechazar vacío. No insertar HTML de entrada.
- Para búsqueda léxica: casefold, normalización Unicode, tratamiento de tildes, términos exactos (errores, siglas, nombres de botones), fragmentos y aliases. Conservar versión original para inferencia semántica; no quitar tildes o palabras a E5 sin evaluación.
- Considerar negaciones y confusión de acciones ("anular" vs "no puedo anular", "crear" vs "eliminar"); devolver evidencia, no asesoramiento generativo.
- Contexto: aplicar impulso moderado a secciones de la pantalla y módulo activos, nunca descartar otras secciones públicas pertinentes solo por contexto. Audiencias elegibles son filtro previo al ranking, con las limitaciones de autorización señaladas.
- Nunca agregar al texto datos de formularios, placas, clientes, credenciales, URL con query string, registros o el estado completo del store.

### 9.2 Búsqueda léxica progresiva

- Reutilizar normalización/fuzzy del kit donde tenga sentido. Comparar baseline determinista contra MiniSearch/BM25 si el catálogo crece.
- Ponderación inicial: coincidencia exacta en ID/código de error/alias > título > keywords > encabezados > cuerpo; después contexto leve. Los valores finales deben calibrarse; no confundir score léxico con una probabilidad.
- Cortocircuito seguro para ID exacto o coincidencia muy clara, con distancia suficiente frente a segundo resultado. Para consultas ambiguas o largas, activar semantic.
- Si modo `lexical`, no crear proceso semántico jamás. Si modo `semantic` explícito, intentar búsqueda semántica aun con resultado léxico, y fusionar o degradar si falla.
- Recuperar, por ejemplo, 10 candidatos léxicos antes de agrupar por sección. No enviar resultados de otras versiones/idiomas no autorizados.

### 9.3 Búsqueda semántica

1. Convertir consulta a embedding usando el encoder fijado.
2. Para cada vector normalizado, calcular producto punto (equivalente a similitud coseno).
3. Obtener top candidatos semánticos (p. ej., 10–20), aplicar filtros, agrupar por sectionId y conservar el mejor fragmento por sección.
4. Fusionar ranking con el léxico, por ejemplo Reciprocal Rank Fusion (RRF):

```text
RRF(s) = w_lex / (k + rank_lex(s)) + w_sem / (k + rank_sem(s))
```

   Una lista sin esa sección aporta cero. Empezar con pesos iguales y k configurable (referencia inicial 60). Tratar código de error o alias exacto como regla de precedencia; calibrar pesos, contexto y umbral con el conjunto de evaluación. Los scores de RRF por sí solos no permiten determinar relevancia absoluta; usar gates individuales validados antes de fusionar.
5. Mostrar máximo tres secciones únicas elegibles. No usar los scores como "porcentaje de certeza" visible.
6. Si ninguna candidata supera criterios calibrados, estado `no-match`; sugerir palabras clave, navegación y soporte configurado por app (sin envío automático).

No introducir una base vectorial: el producto punto lineal es razonable para cientos o pocos miles de fragmentos. Para manuales excepcionalmente grandes, definir límite inicial y medir antes de añadir ANN/infraestructura.

### 9.4 Evaluación de calidad de búsqueda

Crear dataset versionado y ficticio en el kit, más dataset privado por producto en su repo. Incluir preguntas directas, paráfrasis, faltas de ortografía, tildes, error codes, términos ambiguos, varios módulos, negación y fuera de tema. Para cada consulta etiquetar IDs correctos, candidatos aceptables, contexto y si debe abstenerse. No usar solo preguntas idénticas a aliases introducidos en el índice.

Medir baseline léxico, semántico y modo auto: Recall@1, Recall@3, MRR, precisión de la abstención y preguntas sin respuesta. Reportar también frecuencia de activación del modelo y latencias. Separar calibración y evaluación. La aceptación inicial se propone en la sección 15; ajustar mediante evidencia con usuarios.

## 10. Runtime browser y Web Worker

### 10.1 Configuración de referencia

Código ilustrativo, adaptar a versiones/dtypes y tipos reales tras el spike. Ejecutar exclusivamente dentro del Worker semántico, nunca al importar el kit raíz:

```ts
let encoderPromise: Promise<unknown> | undefined;

async function getEncoder(settings: EncoderSettings) {
  if (!encoderPromise) {
    encoderPromise = (async () => {
      const { env, pipeline } = await import("@huggingface/transformers");
      env.allowLocalModels = true;
      env.allowRemoteModels = false;
      env.localModelPath = settings.modelBaseUrl;
      const wasm = env.backends.onnx.wasm;
      wasm.numThreads = 1;
      wasm.proxy = false;              // ya estamos dentro de nuestro Worker
      wasm.wasmPaths = settings.wasmBaseUrl;
      return pipeline("feature-extraction", settings.modelId, {
        device: "wasm",
        dtype: settings.dtype,
      });
    })().catch((error) => {
      encoderPromise = undefined;
      throw error;
    });
  }
  return encoderPromise;
}

// Concepto de codificación:
// await encoder("query: " + input, { pooling: "mean", normalize: true });
// Usar tipos reales, validar dimensiones, truncación y paridad con el indexador.
```

`EncoderSettings` y `dtype` se derivan del manifiesto validado y lock. El pseudocódigo no es un archivo compilable; no copiar `unknown` a la API de producción. Configurar el cargador antes de cualquier sesión; prohibir fetch a orígenes externos también mediante la política de recursos, no solo una bandera de librería. Preferir URLs base resueltas contra el manifiesto del mismo origen. Validar que el cache propio de Transformers.js se comporte bien cuando Cache Storage no esté disponible; desactivarlo si falla. Los nombres y hashes de WASM y JS deben pertenecer a la versión emparejada.

### 10.2 Protocolo versionado entre hilos

```ts
type Request =
  | { v: 1; type: "init"; generation: number; manifestUrl: string }
  | { v: 1; type: "search"; generation: number; requestId: string;
      query: string; context: HelpContext; maxResults: number }
  | { v: 1; type: "cancel"; generation: number; requestId: string }
  | { v: 1; type: "dispose"; generation: number };

type Response =
  | { v: 1; type: "ready"; generation: number }
  | { v: 1; type: "progress"; generation: number;
      phase: "assets" | "model" | "index"; loaded?: number; total?: number }
  | { v: 1; type: "result"; generation: number; requestId: string;
      results: HelpResult[] }
  | { v: 1; type: "error"; generation: number; requestId?: string;
      code: string; recoverable: boolean }
  | { v: 1; type: "disposed"; generation: number };
```

- Protocolo tipado, validar versión y límites de mensaje. Sin objetos React ni callbacks a través de postMessage.
- Worker carga índices pesados directamente o recibe ArrayBuffers transferibles. No clonar sistemáticamente un gran índice entre hilos ni mantener dos copias completas.
- `generation` descarta respuestas de un Worker anterior tras reinicio; requestId evita mostrar una respuesta vieja.
- Procesar una consulta semántica a la vez. Política «latest submitted wins» para consultas nuevas: cancelar pendientes que ya no interesan; no lanzar inferencias concurrentes.
- `cancel` es cooperativo. Una operación síncrona/WASM en curso puede impedir que el Worker lea el mensaje. El cliente distingue cancelar el resultado de interrumpir el cálculo: si vence el watchdog o se exige interrupción real, ejecutar `worker.terminate()`, resolver pendientes y crear otro Worker solo al volver a necesitarse.
- Implementar `onerror` y `onmessageerror`, cierre idempotente; nunca dejar promesas colgadas.

### 10.3 Estados y recuperación

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> LexicalReady: Abrir ayuda
    LexicalReady --> LoadingModel: Consulta ambigua
    LoadingModel --> SemanticReady: Worker inicializado
    LoadingModel --> Degraded: Error / watchdog
    SemanticReady --> Searching: Enviar pregunta
    Searching --> SemanticReady: Resultado o cancelación lógica
    Searching --> Degraded: Timeout / crash
    Degraded --> LexicalReady: Continuar sin IA
    Degraded --> LoadingModel: Reintento explícito / cooldown
    SemanticReady --> LexicalReady: Idle TTL / terminate
    LexicalReady --> Idle: Cierre / dispose
```

El estado degradado no bloquea el flujo normal. Evitar bucles de reinicialización ante errores permanentes y ofrecer una acción de reintento solo cuando tenga sentido.

## 11. Rendimiento, protección de la aplicación y experiencia offline

### 11.1 Política inicial de recursos

| Controles | Valores propuestos en V1 |
|---|---|
| Inicialización | Lazy: al abrir ayuda se carga catálogo; modelo solo por búsqueda semántica necesaria. |
| Hilos ONNX | 1; no elevar automáticamente por hardwareConcurrency. |
| Workers | Máximo 1 semántico activo por instancia de app/pestaña. |
| Inferencia | Una consulta en curso, sin inferencia por keystroke. |
| Timeout caliente | 5 s por defecto; fallback inmediato al vencer. |
| Timeout frío | 30 s por defecto cuando los assets están servidos/preparados; separar carga/descarga de inferencia. Mostrar progreso y cancelación; el valor se calibra después. |
| TTL de inactividad | 5 minutos; no terminar durante inferencia válida. |
| Entrada | 300 caracteres y máximo 256 tokens según contrato. |
| Resultados | 3 por defecto, deduplicados por sectionId. |
| Modo ahorro | `mode: "lexical"` configurable por aplicación y usuario administrador. |
| Modelo | Procesar solo embeddings; no generar tokens ni mantener historial de IA. |
| Telemetría | Ninguna red; métricas técnicas locales sin contenido sensible, desactivables. |

Limitar el número de fragmentos por artefacto y validar bytes antes de cargar. Referencia inicial hasta 5.000 fragmentos (unos 7,32 MiB solo vectores); ampliar tras medición. No crear copias redundantes de los pesos. Un Web Worker evita el bloqueo directo de React, no impide que un sistema con poca RAM se quede sin recursos; si el navegador termina la pestaña por OOM no existe fallback garantizado dentro de esa pestaña.

El modo `auto` puede preferir léxico cuando el dispositivo comunica capacidades reducidas, pero APIs como `navigator.deviceMemory` son aproximadas/no universales. No basar compatibilidad exclusivamente en ellas ni impedir funcionalidad por ausencia de detección. Proveer opción explícita sin IA y activar semántica automáticamente en equipos validados.

### 11.2 Caching y actualización

- Recursos inmutables con fingerprint de modelo, runtime y manual; servir con cache HTTP apropiada. El manifiesto puntero se consulta con revalidación, no con cache inmutable.
- En HTTPS y entornos compatibles, opcionalmente Cache Storage o IndexedDB para recursos; evitar duplicar sin necesidad la cache del runtime y tratar cuota, permisos, expiración y errores como recuperables.
- Assets de una búsqueda se resuelven contra un único artifactSetId; nunca mezclar partes de releases. Cambio de versión: cerrar Worker viejo y validar nuevo conjunto antes de adoptar.
- No persistir consultas por defecto. Cachear recursos públicos/permitidos según política de la app. Limpiar datos de audiencia restringida al terminar sesión si la app los distribuye autorizadamente.
- Si se pierde la conexión externa, los recursos locales siguen funcionando. Si se pierde también la conexión al servidor LAN y no existen localmente en el navegador, informar indisponibilidad y usar lo que esté realmente disponible.
- No exigir que las aplicaciones sin SmartHelp almacenen o descarguen ningún recurso del modelo.

### 11.3 Métricas y presupuestos (objetivos, no mediciones)

| Métrica | Objetivo orientativo para primera validación |
|---|---|
| App sin SmartHelp | 0 solicitudes a modelo/WASM/Worker/catálogo; 0 incremento de IA en bundle de entrada. |
| Apertura de ayuda léxica con catálogo local | P95 hasta 250 ms con 1.000 fragmentos, medir en equipo objetivo. |
| Consulta léxica (catálogo cargado) | P95 hasta 100 ms. |
| Consulta semántica caliente | P95 hasta 2 s en CPU de referencia con 8 GB RAM; menor precisión no se acepta sin evaluar. |
| Cold start | Medir por separado en disco/HTTP cache/frío. Objetivo orientativo ≤ 10 s desde assets locales en equipo de referencia, watchdog configurable. |
| RAM incremental | Presupuesto de diseño ≤ 500 MiB de pico en equipo de 8 GB, medir proceso/Worker/JS/WASM donde se pueda. |
| Tamaño modelo | ~118 MB para archivo cuantizado seleccionado; medir tamaño total incluyendo tokenizer y WASM. |
| Responsividad | Ninguna inferencia o parsing pesado en main thread; sin long tasks atribuibles > 50 ms durante consulta y sin degradación crítica del flujo de trabajo. |
| Liberación | Worker terminado tras TTL/dispose; demostrar que no retiene sesiones ni buffers. El GC/OS puede no devolver inmediatamente toda la memoria al sistema. |

Registrar p50, p95, tamaño descargado, inicialización, CPU, RAM (métrica y limitaciones) y fluidez. Ejecutar pruebas de 4 GB y 8 GB con Windows y CPU común, sin GPU dedicada requerida; Celeron/i3/N100 son perfiles candidatos, no garantías de compatibilidad. Probar en paralelo con una pantalla de operación que actualice lecturas en tiempo real, tecleo, navegación y formularios, y múltiples pestañas.

El SLO de 4 GB se define con resultados reales. Si hay swapping grave o riesgo de pérdida de operación, mantener modo léxico por defecto en el entorno afectado. No prometer los tiempos estimados sin benchmark.

## 12. Diseño UX

### 12.1 Entrada y panel

- Botón «Ayuda» de alcance global dentro del AppShell, junto a acciones del usuario/command palette. No añadir botones flotantes que tapen una báscula o grid. Usar Icon/controles existentes.
- Panel lateral reutilizando Drawer, en móvil a pantalla completa si los patrones del kit lo establecen. Manejar Escape y devolver foco al trigger.
- Encabezado «Ayuda» o «SmartHelp», contexto opcional de módulo, cuadro de búsqueda con etiqueta accesible y botón «Buscar»; Enter envía. No exigir un falso chat.
- Mostrar accesos sugeridos por pantalla al inicio, enlace «Ver manual completo».
- Cada resultado tiene título clicable, breadcrumb, extracto real breve y acción de apertura. No mostrar ranking técnico ni porcentajes de similitud.
- Mostrar «Preparando la búsqueda inteligente…» solo durante carga real; barra determinada solo con datos fiables. Permitir cancelar. Mostrar resultados léxicos provisionales si existen, sin ocultar posteriormente errores.
- Si falla el modelo: «La búsqueda inteligente no está disponible. Puedes seguir buscando en el manual». Si no hay coincidencia: «No encontré una sección que responda a esta pregunta. Prueba otras palabras o consulta el manual».
- Un visor interno enlaza a la sección concreta mediante ID/anchor y preserva la UI de origen. Validar enlaces, foco al heading y botón atrás; permitir apertura de la ruta de documentación mediante callback del consumidor.
- Integrar un comando en la paleta y atajo configurable. F1 es deseable pero puede abrir ayuda del navegador; validar comportamiento y colisiones con atajos del kit. No alterar atajos existentes; ofrecer fallback visual o combinación alternativa.
- No usar colores hardcodeados: aplicar tokens del kit, verificar todos los skins y modos; tamaños y densidades desde tokens, respetar responsive.
- Textos mediante `help.*` en i18n; mantener nomenclatura del repositorio. Accesibilidad: estado live-region para progreso/resultados, navegación de teclado, foco, contraste y control de movimiento. No anunciar repetidamente cada tick de progreso.

Boceto conceptual (no UI final):

```text
┌──────────────── Aplicación empresarial ────────────────┐
│ Módulo: operación                          [ ? Ayuda ] │
│                                                       │
│  Formulario / tabla / operación       ┌── Ayuda ── [×]┐│
│                                        │ Pesajes       ││
│  Continúa funcionando                  │ ¿Qué necesitas?││
│                                        │ [Pregunta ...] ││
│                                        │ [Buscar]      ││
│                                        │               ││
│                                        │ Corregir peso ││
│                                        │ Manual › ...  ││
│                                        │ Realizar repesaje│
│                                        │ Ver manual    ││
│                                        └───────────────┘│
└────────────────────────────────────────────────────────┘
```

## 13. Seguridad, privacidad y operación empresarial

1. **No ejecución de acciones.** El motor solo retorna referencias de catálogo. No existe evaluación de código, prompt con instrucciones operativas, llamadas a APIs de negocio ni ejecución por lenguaje natural.
2. **Recursos de mismo origen.** Rechazar URLs no autorizadas, esquemas peligrosos (javascript:, data: para navegación, etc.), traversal y destinos de red fuera de configuración. El manual puede tener links externos explícitos solo si una política de la app lo permite; el modo offline no promete abrirlos.
3. **Markdown seguro.** Renderizar con el mecanismo del kit cuando sea seguro; deshabilitar HTML crudo o sanitizar por diseño, evitar `dangerouslySetInnerHTML` con contenido no confiable; validar enlaces, imágenes y anclas. Probar XSS.
4. **Integridad de supply chain.** Pin de versiones, lock Bun y hashes. Respetar mínimo release age del repo para paquetes nuevos. Verificar origen y avisos. Hashes del manifiesto ayudan a detectar corrupción; no sustituyen un canal de publicación autenticado. No confiar en un hash recibido junto a contenido de un origen arbitrario.
5. **Confidencialidad.** No usar el filtrado de audiencias en JS como límite de acceso. Todo lo entregado al navegador puede inspeccionarse. Si un documento no debe llegar a un rol/tenant, excluirlo de su bundle o autorizar su entrega desde el servidor de app existente. No enviar secretos al modelo.
6. **CSP.** Documentar la política mínima de `worker-src`, `connect-src`, `script-src` y requisitos reales de compilación WASM para el navegador objetivo. Preferir worker del mismo origen, sin blob obligatorio, sin `unsafe-eval` amplio. Evaluar permiso específico `wasm-unsafe-eval` cuando aplique. No relajar seguridad de toda la app para corregir un fallo sin revisión.
7. **Límites anti abuso.** Capar input, concurrencia y tamaños; validar JSON, vetar mensajes inválidos. Evitar ciclos de reinicio. Terminar Worker cuando se desmonte o haga falta; no lanzar tareas nuevas tras dispose.
8. **Privacidad de consultas.** En Sentry/observabilidad existente no registrar preguntas, pasajes, nombres, datos de clientes ni rutas sensibles. Códigos de fallo y métricas técnicas agregadas son suficientes. Configuración por defecto sin transmisión externa.
9. **Separación de negocio.** Ningún import del código particular de OmniTrax/MRQ/etc. en el kit. El consumidor aporta manual, versión y contexto; la ayuda se deshabilita sin romper el sistema operativo de negocio.

## 14. Plan de pruebas

Adaptarse a `bun test` co-localizado, `renderToStaticMarkup` para componentes según reglas del repo, y revisión de comportamiento del playground y E2E del ejemplo/consumidor. Para Worker/WASM requieren pruebas con navegador real; no simulación DOM como única evidencia.

### 14.1 Unitarias y contratos

- Normalización ES-CO, acentos, aliases, error code, ID exacto, puntuación y longitud de consultas.
- Ranking léxico, filtros, desempate determinista, impulso contextual, RRF, similitud coseno, top-k, abstención y deduplicación.
- Parser/fragmentador Markdown: front matter, headings, anchors, Unicode, cambios de título, límites de tokens, links no válidos.
- Manifiesto: schemaVersion, appId/version, ordinal de row-map, longitud y dimensión de vectores, SHA de recursos, mismo origen, archivos ausentes, IDs duplicados y mismatch.
- Múltiples búsquedas, respuestas fuera de orden, generaciones viejas, AbortSignal, timeouts, worker crash/dispose/idle; mocks inyectados.
- UI SSR/import: no acceso prematuro a window, navigator o Worker durante import/render de servidor; errores y estados degradados; no crear engine repetido.
- Seguridad: HTML malicioso, enlaces javascript:, escapes de path, manifiesto manipulado, roles filtrados, sin contenido sensible en logs.

### 14.2 Integración / E2E con navegador

| Caso | Prueba de aceptación |
|---|---|
| App sin módulo | Build e inicio correctos sin dependencias IA; grafo de entrada sin Transformers.js/ONNX, red sin assets de ayuda. |
| Modo léxico | SmartHelp abre, busca, navega a ancla; no se descarga ni inicializa modelo. |
| Primera pregunta semántica | Descarga/carga solo recursos locales permitidos, Worker realiza inferencia real; top esperado. |
| Siguiente búsqueda | Reutiliza sesión del Worker; no redescarga innecesariamente el modelo. |
| Offline local desde primer uso | Bloquear Internet, mantener servidor local disponible, probar ayuda, modelos y manual. Capturar red. |
| App cloud aprovisionada | Probar offline según su estrategia real de cache; no afirmar soporte sin activos locales disponibles. |
| HTTP privado de LAN | Validar Worker/WASM monohilo, sin cross-origin isolation y con cache especializada ausente. |
| Fallo de modelo/WASM | Forzar 404 y archivo corrupto; respuesta léxica, UI operativa, diagnóstico controlado. |
| Timeout/cancelación | Forzar Worker lento, cancelar y verificar watchdog/terminate, promesas resueltas y búsqueda siguiente válida. |
| Navegación y contexto | Módulo y ruta cambian sin recrear Worker; foco y navegación de artículo correctos. |
| Multitab / poca RAM | 2–3 pestañas y tareas normales; medir picos y usar modo ahorro. |
| Actualización | Versión nueva de manual/índice/modelo; no mezclar artefactos ni aceptar vectores incompatibles. |
| Tema y accesibilidad | Siete skins × claro/oscuro, densidades, teclado, móvil; contraste y focus management. |
| CSP/restricción | No necesita CDN ni host externo; no obliga a desactivar controles globales. |

Verificar Chrome/Edge y Firefox de versiones soportadas por Anexa; WebView2/Electron/Tauri y móviles son verificaciones de adopción posterior o específica, no declarar compatibilidad universal. Playwright es candidato para E2E invocado desde Bun, conforme al repo y toolchain efectivamente compatibles. Si la infraestructura existente usa otro runner, adaptarse.

### 14.3 Prueba de paridad

Con 20 consultas/pasajes conocidos, comparar embedding generado por build y por Worker browser. Validar dtype, prefijos, dimensión y normalización; medir similitud entre vectores y ranking de ejemplares conocidos. Fijar tolerancia numérica en una prueba y registrar diferencias debidas al backend/quantization. Bloquear release semántico si hay desviaciones que alteran resultados relevantes.

## 15. Criterios de aceptación de V1

No considerar terminada V1 hasta que se cumplan los puntos obligatorios y se reporten resultados medidos. Los umbrales de búsqueda/rendimiento son objetivos de diseño, se ratifican con benchmark.

- [ ] Un solo repo y paquete; imports actuales siguen funcionando; `bun run typecheck` y `bun test` pasan o se documentan fallos preexistentes verificables.
- [ ] `@anexa/ui/smart-help` y subrutas core/build documentadas y utilizables desde consumidor real de ejemplo con Bun, sin tocar APIs existentes innecesariamente.
- [ ] Instalación de app sin ayuda y build sin dependencias/recursos pesados de IA obligatorios. Evidencia de tamaño de bundle y red.
- [ ] Manual de ejemplo, indexación Markdown y catálogo reproducible, IDs y enlaces comprobados.
- [ ] Búsqueda léxica funcional desde primer uso; modelo se activa solo según política.
- [ ] E5 cuantizado funcionando de verdad en Web Worker, WASM CPU con 1 hilo y sin GPU.
- [ ] Ninguna solicitud externa desde SmartHelp en ejecución; verificar network log con Internet bloqueado.
- [ ] El manual y modelo empaquetados funcionan en servidor local de una aplicación sin Internet, incluida una prueba de HTTP LAN sin requisitos especiales de aislamiento.
- [ ] Ante fallo/timeout la app sigue operativa y SmartHelp ofrece fallback; cero promesas sin resolver.
- [ ] Navegación abre la sección exacta; no devuelve enlaces inventados ni contenido fuera del catálogo permitido.
- [ ] UI integra Drawer/tokens/i18n/atajos y funciona en skins, densidades, móvil y teclado.
- [ ] Dataset de ≥ 60 consultas anotadas, al menos 15 fuera de tema/ambiguas según revisión del equipo. Meta inicial Recall@3 ≥ 90% en consultas respondibles y abstención correcta ≥ 85% en no respondibles; comparar modos. No asumir que esas cifras se lograron.
- [ ] Benchmarks en equipo de 8 GB y perfil de 4 GB, métricas de carga fría/caliente, picos de RAM, latencia, FPS/long tasks o timers y reactividad de pantalla. Evaluar objetivos de sección 11 y decidir modo por defecto de equipos limitados.
- [ ] Informe de licencias, hashes y revisiones de modelo/runtime; deploy reproducible; no binarios grandes ni manuales privados commiteados.
- [ ] Guía de adopción, guía para autores del manual, troubleshooting, demo del playground y changelog listos.

Si los criterios de calidad o recursos no se cumplen, mantener el módulo opt-in en modo léxico y etiquetar semantic como experimental hasta corregirlo. No quitar las protecciones para alcanzar latencia.

## 16. Plan de ejecución por etapas (orden obligatorio)

| Etapa | Trabajo | Entregables / exit gate |
|---|---|---|
| 0 — Spike | Verificar compatibilidad Bun/transformers/ONNX, worker browser, cuantización, modelo local, HTTP LAN, estrategia para indexar desde Bun. Evaluar tamaño y licencias. | PoC mínima con inferencia real en navegador e índice de 5 secciones. Evidencia de fetch solo local; decisión técnica documentada. No construir toda la UI antes de este gate. |
| 1 — Contrato | Tipos, config, esquema de manifiesto, parser Markdown, anchors, indexador léxico y artefactos estáticos reproducibles. | Tests de validación y navegación; fixture de manual ficticio. |
| 2 — Core léxico | Engine headless, catálogo, fuzzy/BM25 si se justifica, contexto, timeout de recursos, ranking y abstención. | Baseline y pruebas de consumidor sin IA. |
| 3 — Motor semántico | Adapter E5, Worker protocol, worker-client, vectors, RRF, lazy loading, concurrencia, watchdog, fallback y cache opcional. | Paridad build/browser, inferencia real, pruebas offline y fallos. |
| 4 — UI | Componente SmartHelp, Provider/Drawer, resultados, visor, shell y atajos, i18n, estilos por tokens. | Playground completo y accesible, sin duplicación visual. |
| 5 — Build consumidor | Exports, peer opcional, CLI/función build, lock/licencias, assets versionados, guía de adopción. | Dos consumidores ficticios: sin IA y con IA; build reproducible Bun. |
| 6 — QA | Dataset de relevancia, calibración, tests E2E, 4/8 GB, offline, LAN, multitabs, actualización. | Informe de benchmark y criterios de aceptación cumplidos o brechas explícitas. |
| 7 — Piloto | Integración propuesta en OmniTrax y manual versionado en su propio repo (en trabajo posterior autorizado). | Usuarios piloto; recopilar preguntas no respondidas de forma anonimizada y voluntaria; corregir manual/thresholds. |

Para cada etapa, Codex debe reportar archivos cambiados, comandos ejecutados, tests/errores, decisiones, limitaciones y próximo gate. No redactar un reporte de "éxito" sin pruebas reales. Mantener commits pequeños y coherentes si se autoriza hacer commits.

## 17. Estrategia de evolución

- **V1 SmartHelp Search:** recuperación de enlaces verificados, ayudas contextuales, funcionamiento offline, modo ahorro.
- **V1.x:** calibración por dominio, mayor cobertura de manual, idiomas adicionales, diagnóstico local más útil y cache afinada tras medición.
- **V2 SmartHelp Guide:** sugerencias por campo, tutoriales, resaltado de elementos y navegación guiada; no automatización de acciones críticas sin otro diseño.
- **V3 (solo si se justifica):** proveedor generativo opcional basado en manual y fuentes explícitas. No adoptar hasta evaluar coste, precisión, seguridad y hardware; conservar búsqueda no generativa como opción predeterminada.

No crear automáticamente nuevos repositorios, runtimes de backend o servicios en etapas futuras. El aislamiento lógico conserva la posibilidad de extraer un módulo si la escala lo exige, pero no es requisito actual.

## 18. Entregables que Codex debe dejar listos

1. Código funcional del módulo opcional y API headless en `anexa-ui`.
2. Exports y estrategia de dependencias opcionales; validación en build Bun consumidor.
3. Tooling de indexación, manifest/schema, model lock y pipeline reproducible de assets.
4. Manual ficticio y demo playground para probar preguntas, navegación y degradación.
5. Pruebas unitarias, integración navegador y evidencia de no regresión del kit.
6. Dataset anotado y resultados comparativos de búsqueda/benchmark, incluyendo fallos.
7. Documentación de adopción, autoría, compatibilidad, CSP, empaquetado offline y diagnóstico.
8. Borrador de changelog y propuesta de release sin publicar automáticamente.
9. Informe final con decisiones que difieran de esta especificación y justificación basada en pruebas.

## 19. Referencias técnicas verificadas para implementación

Documentación de partida, revisada para esta propuesta. Volver a comprobar APIs contra las versiones instaladas y la revisión fijada de código/modelo en el spike.

- [Repositorio Anexa UI](https://github.com/anexa-digital/anexa-ui) — estructura, convenciones y distribución como código fuente.
- [package.json](https://github.com/anexa-digital/anexa-ui/blob/master/package.json), [CLAUDE.md](https://github.com/anexa-digital/anexa-ui/blob/master/CLAUDE.md), [exports reales en src/index.ts](https://github.com/anexa-digital/anexa-ui/blob/master/src/index.ts).
- [Bun bundler](https://bun.com/docs/bundler) — build browser con entrypoints explícitos; no asumir empaquetado de Worker automático.
- [Transformers.js: modelos locales y configuración WASM](https://huggingface.co/docs/transformers.js/en/custom_usage) y [API de entorno](https://huggingface.co/docs/transformers.js/en/api/env).
- [ONNX Runtime Web: flags y sesiones](https://onnxruntime.ai/docs/tutorials/web/env-flags-and-session-options.html) — opciones WASM, threads, rutas de binarios y compatibilidad.
- [ONNX Runtime Web: diagnóstico de rendimiento](https://onnxruntime.ai/docs/tutorials/web/performance-diagnosis.html) — selección de threads y cuantización; para este proyecto priorizar 1 hilo frente a throughput.
- [Modelo original E5 multilingual small](https://huggingface.co/intfloat/multilingual-e5-small) — dimensionalidad, prefijos, normalización y licencia declarada.
- [Conversión ONNX para Transformers.js](https://huggingface.co/Xenova/multilingual-e5-small) y [archivos ONNX disponibles](https://huggingface.co/Xenova/multilingual-e5-small/tree/main/onnx) — comparar variante de 8 bits y fijar revisión/hash, no usar main en producción.
- [MDN: Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) y [Worker.terminate()](https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate).
- [MDN: CacheStorage](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage) — considerar exigencias de contexto seguro.

## 20. Resumen de las decisiones

**SmartHelp vive en Anexa UI.** Un repositorio, un paquete, una subruta opcional, un sistema de diseño. La aplicación consumidora solo aporta manual, versión, ruta de artefactos y contexto. El navegador realiza las consultas; el build precalcula el conocimiento documental. El modelo de embeddings local se utiliza únicamente si la búsqueda tradicional no basta. No se crea ninguna infraestructura de inteligencia artificial en el backend.

La prioridad es proteger la continuidad de la aplicación empresarial: la ayuda nunca debe ser un requisito para pesar un camión, escribir un formulario, procesar RFID, registrar una solicitud o continuar con un proceso operativo.

**Aspectos pendientes de validación:** compatibilidad exacta de Bun con el paquete de inferencia durante indexación, construcción del Worker desde una dependencia Git, versión y variante cuantizada definitiva, rendimiento y memoria de PCs reales, calidad de búsqueda y comportamiento en HTTP LAN / CSP. El diseño fija gates explícitos para resolverlos. Las cifras de rendimiento de este documento son metas, no resultados obtenidos de una implementación existente.
