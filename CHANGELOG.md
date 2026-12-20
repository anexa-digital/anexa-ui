# Cambios

## Sin publicar — SmartHelp

- Módulo opt-in de ayuda contextual: catálogo local, búsqueda textual, panel lateral y resultados enlazados al manual, con contrato para un adaptador semántico futuro.
- Slot opcional `AppShell.sidePanel`, demo y guía para aplicaciones y agentes. La inferencia semántica sigue pendiente de validación.

## v0.16.1 — 2026-12-18

- El enlace «volver» de `PageHeader` toma la altura de un control bajo el dedo (medía 19 px). Lo encontró la
  prueba de tableta de una app adoptante. Con mouse nada cambia.

## v0.16.0 — 2026-12-18

Lo que faltaba para usar una app con el dedo en una tableta. Todo va detrás de `pointer: coarse`: con mouse nada
cambia, y la app no tiene que hacer nada más que subir la versión (`docs/ADOPCION.md` §De 0.15 a 0.16).

- **Un toque abre la fila** (`DataGrid`, `ServerGrid`): con el dedo no hay doble clic, así que `onOpen` responde al
  primer toque, como ya hacían las tarjetas en un teléfono. Tocar la casilla, un enlace o el menú de la fila sigue
  siendo de ese control. Con mouse sigue el doble clic.
- **`LineEntryGrid` tiene «Agregar línea»** bajo la grilla: hace lo mismo que Enter en el último campo del
  borrador, para quien no tiene teclado.
- **`ShortcutBar` dice por qué**: un botón deshabilitado con `reason` se puede tocar y muestra el motivo sobre la
  barra unos segundos (antes solo estaba en el `title`, que un dedo no ve). La barra además pasa a varias filas en
  vez de desplazarse de lado.
- **Casillas y radios de 22 px**, las del kit y las que la app escriba a mano.
- Los botones del selector de registros (limpiar, abrir) toman la altura de control; el asa del panel lateral se
  ensancha; las celdas de `Table` y `LineEntryGrid` (`cellClass`, `headClass`) ganan aire.
- En pantalla angosta los avisos (`toast`) quedan sobre la barra inferior, no encima.
- `COARSE` en `lib/media` para `useMediaQuery`.

## v0.15.0 — 2026-12-07

Un panel de instrumento para la lectura, una hoja de papel para el documento y un skin de mostrador. Nada cambia en
lo existente: las dos piezas se piden con una propiedad y el skin se elige como los demás (`docs/ADOPCION.md` §De
0.14 a 0.15).

- **`LiveReadout` con `display="lcd"`**: dibuja la lectura como el panel de un instrumento, con bisel oscuro,
  cristal y cifras de siete segmentos (los segmentos apagados se ven tenues detrás). El estado va en palabra sobre
  el cristal y en una luz en el bisel; `signal` tiñe el cristal, y mientras la lectura se mueve la cifra se atenúa:
  el estado nunca depende solo del color. La unidad va junto a la cifra, escrita como llega («kg», «mL»). Sin valor,
  cada motivo tiene su dibujo: guiones sin señal, una barra arriba fuera de rango y el cristal apagado. Una cifra
  larga se encoge entera hasta caber: nunca pierde sus primeros dígitos. Conserva `data-state`, `data-signal`,
  `data-readout-state` y `data-readout-value` (con el texto de la cifra) y lo que oye un lector de pantalla. `hint`
  y los botones quedan bajo el panel. El panel conserva sus colores en todos los skins y modos (tokens `--lcd-*`),
  como un aparato sobre la mesa. Por defecto sigue `display="plain"`.
- **`decimal`** (en `LiveReadout` y `SegmentDigits`): la marca decimal del formato. Con ella, el otro separador es
  agrupación y se dibuja como aire: en un instrumento un punto es siempre el decimal, y «12.340» con punto de miles
  se leería doce coma tres. Sin ella la cifra se dibuja como está escrita.
- **`SegmentDigits`**: las cifras de siete segmentos solas, para otro contador o medidor. Recibe el texto ya
  formateado y lo pinta carácter por carácter, sin redondear ni recortar; es un SVG, sin tipografía nueva. Solo, es
  una imagen nombrada por su valor. `drawable(texto)` dice si los segmentos pueden dibujarlo; `LiveReadout` escribe
  en la tipografía de cifras lo que no pueden (una palabra, un símbolo) en vez de dejar celdas vacías.
- **`DocumentPreview` con `paper`**: muestra el documento como una hoja que sale de la ranura de una impresora
  sobre la mesa, con el ancho de su papel: `sheet="page"` (por defecto) o `sheet="receipt"` para el rollo de una
  impresora de tiquetes (tokens `--sheet-page`, `--sheet-receipt`, `--sheet`, `--desk`, `--device`). Mientras
  `print="printing"` la hoja entra con un movimiento corto (ninguno con `prefers-reduced-motion`).
- **Skin `counter`**: el mostrador donde están la báscula y la impresora. Grafito cálido (crema en modo claro) para
  que resalten el aparato y el papel; un solo amarillo de señal para la acción principal, y verde, naranja y rojo
  solo para estados. Títulos y cifras en Barlow Condensed (OFL, autoalojada), luces que brillan en oscuro y teclas
  visibles. `theme.test.ts` comprueba su contraste en ambos modos.
- El playground los tiene en «Puesto de trabajo» (botón «Panel LCD»).

## v0.14.0 — 2026-12-04

Una gráfica para lo que cambia con los días. Nada cambia en lo existente (`docs/ADOPCION.md` §De 0.13 a 0.14).

- **`TimeSeries`** (en `@anexa/ui/charts`): de una a tres series sobre momentos en orden (días, semanas, meses), como
  líneas o como barras lado a lado (`kind="bars"`). `points` son los momentos, cada uno con su `label`, sus `values`
  (uno por serie; `null` es un momento sin dato: conserva su lugar, corta la línea y no dibuja barra) y sus `texts`,
  la cifra como la lee una persona, con su unidad: van al tooltip y a la tabla. `series` nombra cada serie y
  `pointLabel` encabeza la primera columna de la tabla («Día»). La escala siempre incluye el cero y crece a marcas
  redondas; bajo el eje solo se escriben las etiquetas que caben. Como las demás gráficas: tooltip con el ratón y con
  el foco, leyenda cuando hay más de una serie y los mismos datos como tabla. Sin momentos muestra `empty`.
  `timeSeriesShape` es la geometría sin interfaz.
- El playground la tiene en «Paneles».

## v0.13.0 — 2026-12-04

Un semáforo para la lectura que alguien espera de lejos. Nada cambia en lo existente (`docs/ADOPCION.md` §De 0.12 a
0.13).

- **`LiveReadout` con `signal`**: pinta todo el panel según el estado, no solo la etiqueta. Verde en reposo
  (`stable`), ámbar mientras se mueve (`moving`), rojo sin valor (`no-signal`, `out-of-range`); un instrumento
  apagado (`off`) no enciende nada. El borde toma el tono, el fondo su versión suave y la cifra el color de la luz.
  El estado se sigue diciendo con su palabra y su punto: el color nunca es la única señal. Sin `signal` el panel se
  dibuja igual que antes. El panel expone `data-signal` (`ok`, `warn`, `bad`) para una prueba de navegador.

## v0.12.0 — 2026-11-26

Tres componentes para pantallas que vigilan muchas cosas a la vez (un tablero de equipos, sedes o servicios). Nada
cambia en lo existente (`docs/ADOPCION.md` §De 0.11 a 0.12).

- **`Sparkline`** (en `@anexa/ui/charts`): la tendencia de una serie en el espacio de una palabra, para una celda de
  tabla o una tarjeta. `values` es la serie en orden y un `null` es un momento sin dato: conserva su lugar y corta la
  línea. `tone` la colorea como un estado (`quiet`, `neutral`, `info`, `ok`, `warn`, `bad`), `area` rellena bajo la
  línea, `last` marca el último valor, y `min` / `max` fijan la escala para comparar varias entre sí. `ariaLabel` es
  obligatorio: el dibujo solo no le dice nada a un lector de pantalla. Sin ejes ni tooltip; la cifra va al lado, como
  texto. Una serie vacía, de un solo valor o constante se dibuja sin errores (línea base, punto, línea al medio).
  `sparklineShape` es la geometría sin interfaz.
- **`Tabs`**: pestañas de verdad sobre el mismo aspecto de `tabBarClass` / `tabClass`. La pantalla es dueña de la
  elegida (`value` / `onChange`, así puede vivir en la URL); `items` son `{ id, label, badge?, disabled? }` y
  `children` es el contenido de la elegida, o una función que recibe su id; sin `children` dibuja solo la barra.
  ← → recorren la barra y eligen, Inicio y Fin van a los extremos, una pestaña deshabilitada se salta, y Tab sale de
  la barra hacia el contenido. `label` nombra la barra. `nextTab` es esa navegación sin interfaz. `tabBarClass` y
  `tabClass` siguen igual, para la pestaña que es un enlace.
- **`TreeView`**: una jerarquía para recorrer (zona → sede → equipo), de unos cientos de nodos. Cada nodo es
  `{ id, label, children?, icon?, trailing?, data? }`; `trailing` es lo que la app quiera al final de la fila (una
  luz, un conteo). Qué ramas están abiertas lo lleva la pantalla (`expanded` / `onExpandedChange`) o el propio árbol
  desde `defaultExpanded`. Con `onSelect` un clic, ⏎ o Espacio eligen un nodo y `selected` lo marca; sin él, abren y
  cierran la rama. ↑ ↓ recorren las filas, → abre o entra, ← cierra o sube, Inicio y Fin van a los extremos. Sin
  nodos muestra `empty`. `treeRows` y `treeMove` son las filas a la vista y la navegación sin interfaz.
- El playground los tiene en «Paneles».

## v0.11.0 — 2026-11-25

Seis correcciones que una app encontró en uso y un componente nuevo. Nada rompe: basta subir el tag
(`docs/ADOPCION.md` §De 0.10 a 0.11 dice qué puede borrar la app).

- **Corrección en las grillas: el menú «⋯» de una fila ya no se cierra cuando la pantalla se vuelve a pintar.** Con
  `rowActions` escrito en línea (lo normal), cada render reconstruía la columna de acciones y React remontaba todos
  los menús, así que el abierto desaparecía (una pantalla con datos en vivo lo cerraba cada pocos segundos). La
  columna ahora se construye una vez y lee la función más reciente al dibujar: `DataGrid`, `ServerGrid` y las
  secciones de una lista agrupada. Ya no hace falta memorizar `rowActions`. `useActionsColumn` lo ofrece a quien
  arma su propia tabla; `actionsColumn` sigue igual.
- **Las secciones de una `ServerGrid` agrupada muestran la columna «⋯»**: antes sus filas solo tenían las teclas.
- **Corrección en las acciones masivas: el resumen ya se ve.** Al terminar, la grilla limpia la selección; la barra
  de selección desaparecía y con ella el diálogo, antes de mostrar «Se aplicó a N», lo omitido y cada fallo. El
  diálogo vive ahora fuera de la barra y el resumen queda hasta «Cerrar», también cuando la acción eliminó sus filas.
- **Corrección en `Drawer` en el teléfono**: a pantalla completa quedaba al mismo nivel que las pestañas inferiores
  del shell, que tapaban su pie y sus botones. Ahora las cubre.
- **Corrección en `Dialog`: el foco abre en el contenido, no en «×».** El orden: `initialFocus` si se pasa; el
  control marcado con `data-autofocus`; el primer campo o control del cuerpo; el primer botón del pie; «×» solo si
  no hay nada más. `useConfirm` con motivo abre en el campo del motivo (antes, en el botón).
- **Corrección en `Facts`**: un dato `wide` en una lista de una columna creaba una segunda columna fantasma y
  estrechaba los demás. `wide` solo se aplica con `columns={2}`.
- **Corrección en la hora de `DateTimeInput`**: el campo tenía un ancho fijo en px y recortaba «p. m.» / «PM» con
  reloj de 12 horas, más cuanto mayor la letra (otro skin, densidad cómoda). El ancho sigue ahora a la fuente.
- **`TimeInput`** (valor `HH:MM`) y **`timeInputClass`**: una hora sola con ese mismo ancho, para no escribir
  `<input type="time">` con un ancho a mano.
- **`Timeline`**: lo que pasó con un registro, agrupado por día en la zona de la persona: icono, tipo, título, quién,
  hora, texto, enlace al registro y acciones por entrada; estados de carga, error y vacío, y `footer` para «Ver
  más». `timelineDays` es el agrupado sin interfaz. Una fecha sin hora (`YYYY-MM-DD`) se muestra sin reloj.
- Las pruebas del kit dibujan componentes a texto (`react-dom/server`): `useMediaQuery` y las preferencias de la
  grilla responden también sin navegador. El playground tiene la pantalla «Casos» con lo corregido aquí.

## v0.10.1 — 2026-11-17

Ninguna fecha del kit usa ya el selector nativo en escritorio: su calendario no toma el tema y escribe en el formato
del navegador (`mm/dd/yyyy`).

- **Filtros de la grilla** (`FilterBar`): un campo `date` se escribe y se elige con `DateInput` (también los dos
  extremos de «entre»), en el formato de la persona y con el calendario del tema.
- **`TextField type="date"`** muestra `DateInput`. Lo recomendado sigue siendo `DateField`, que además avisa cuando lo
  escrito no es una fecha.
- **`DateInput`** recibe `ariaLabel` para cuando ningún `<label>` lo nombra (un filtro de barra «Desde / Hasta»).
- Recordatorio: el formato sale de `setPreferences({ dateFormat })` (`YYYY-MM-DD` por defecto, `DD/MM/YYYY`,
  `MM/DD/YYYY`); el valor siempre es ISO y el ISO se acepta al escribir en cualquier formato. En el teléfono sigue el
  selector del sistema.

## v0.10.0 — 2026-11-16

Puestos de trabajo que se operan con el teclado y dependen de dispositivos (una báscula, una impresora). Nada cambia
en lo existente.

- **`LiveReadout`**: el valor en vivo de un instrumento, grande, con su estado en una palabra y una luz (`stable`,
  `moving`, `no-signal`, `out-of-range`, `off`). La cifra cambia muchas veces por segundo y es muda para los lectores
  de pantalla; una región aparte anuncia solo cuando el valor queda en reposo o se pierde la señal
  (`readoutAnnouncement` da ese texto). Los hijos son las acciones junto a la lectura.
- **`ShortcutBar`**: la fila fija de acciones con su tecla siempre dibujada (`actions: BarAction[]`). Registra cada
  atajo mientras está montada (aparecen en «?»), las teclas de función funcionan aunque el foco esté en un campo, y
  cada acción es también un botón. `reason` explica por qué una está deshabilitada.
- **`LineEntryGrid`**: líneas que se escriben una tras otra sin soltar el teclado. Cada celda editable es un campo; ⏎
  recorre los campos como un formulario, ↑ ↓ cambian de línea, Esc descarta lo escrito, Ctrl/⌘ ⌫ quita la línea, y la
  última fila es el borrador de la línea nueva (`draft`). `onCommit` recibe cada celda cambiada; si rechaza, el texto
  queda en la celda. `nextCell` es la misma navegación sin interfaz.
- **`DocumentPreview`** y **`PrintBadge`**: un documento emitido tal como saldrá impreso, con el estado de su
  impresión (`queued`, `printing`, `printed`, `failed`, `none`) y sus acciones.
- **`ConnectionStatus`** y **`DeviceStatus`**: el enlace con el servidor (y cuánto falta por enviar) y cada
  dispositivo del puesto, con color y palabra. `linkStateOf(fallos)` decide entre en línea, reconectando y sin
  conexión.
- **`StatusBar`** acepta `children`: los estados propios de la app entre la salud del sistema y el código.
- Corrección en `RecordPicker`: ⏎ pulsado antes de que la búsqueda responda ya no elige de la lista anterior; espera
  el resultado de lo escrito y toma su primera opción. Quien escribe rápido y confirma obtiene lo que escribió.
- Corrección en `RecordPicker`: al salir del campo con Tab la lista se cierra; antes quedaba abierta sobre los campos
  siguientes hasta un clic fuera.
- Corrección en el skin `terminal`: la tecla dibujada sobre un botón de acento (`kbd-on-accent`) tomaba el color de
  acento y no se veía; ahora toma la tinta del botón.


## v0.9.2 — 2026-11-13

Texto largo completo en las grillas. Nada cambia en lo existente.

- **`meta.wrap`** en una columna de `DataGrid` o `ServerGrid`: la celda muestra el texto entero, ajustado y con sus
  saltos de línea, y la fila crece lo que haga falta (las demás celdas de la fila se alinean arriba). Con muchas
  filas la virtualización mide cada fila en lugar de suponer una altura. En el teléfono, las tarjetas también
  muestran ese campo entero.

## v0.9.1 — 2026-11-13

Corrección: la búsqueda rápida y la exportación (Excel y CSV) de `DataGrid` ahora leen las columnas definidas con
`accessorFn`. Antes solo leían `accessorKey` y `meta.text`, así que esas columnas salían vacías en el archivo y la
búsqueda no las encontraba. Sin cambios de API: basta actualizar.

## v0.9.0 — 2026-11-13

Texto libre con etiquetas insertadas desde listas. Nada cambia en lo existente.

- **`TokenEditor`**: un cuadro de texto donde algunas piezas son referencias (una variable, una acción, un archivo)
  guardadas como token (`⟦tipo:clave⟧`) y mostradas con su nombre legible, como una etiqueta que no se parte. Una
  barra «Insertar» con una lista por grupo (`groups`), con búsqueda, flechas y Enter, pone la etiqueta donde está el
  cursor; alrededor se escribe como siempre (Enter hace salto de línea). Al pasar por encima, la etiqueta explica qué
  hace (`help`). Un token que ninguna lista conoce se ve en tono de aviso, para corregirlo antes de guardar; `extra`
  da nombre a los que ya no se listan. Una opción con `disabled` se ve pero no se inserta.
- **`TokenField`** para los formularios (`form.AppField … <f.TokenField groups={…} />`).
- **`tokenParts`, `unknownTokens`, `insertToken`, `TOKEN_PATTERN`**: lo mismo sin interfaz, para validar en la app
  (por ejemplo, avisar de etiquetas que ya no existen antes de guardar).

## v0.8.1 — 2026-11-12

Los desplegables ya no salen tapados ni recortados. Sin cambios de API: basta actualizar.

- **Todo lo que flota va a la capa superior del navegador** (Popover API nativa, sin librería): menús (`Menu`,
  `MenuList`: acciones de fila, menú de columna, «Mover a…» del tablero), `PopoverPanel` (calendario, filtros, vistas,
  columnas, tema), la lista de `RecordPicker`, los desplegables del menú superior, el flyout del riel y `Tooltip`.
  Ninguna celda fijada de la grilla, columna del tablero, Drawer ni diálogo los tapa o recorta. Se abren debajo y, si
  no caben, arriba; siguen a su botón al desplazar la página y se ajustan al borde de la pantalla.
- **`useFloating` y `FLOATING`** (nuevos, exportados) para el desplegable propio de una app: el panel lleva
  `popover="manual"`, `ref={useFloating({ align })}` y `className={FLOATING …}`, dentro de la caja de su botón.
- `MenuList` ya no necesita `anchor` (se acepta y se ignora).
- **Menú superior**: los grupos que no caben pasan a «Más ▾» en vez de montarse sobre el buscador; el nombre de la
  app no se parte en dos líneas.

## v0.8.0 — 2026-11-13

Piezas que pedía un CRM (pipeline por etapas, conversación de WhatsApp, citas con hora). Nada cambia en lo existente.

- **`StageBoard`**: registros en columnas por etapa. Una tarjeta se mueve arrastrándola (eventos nativos, sin librería)
  o, con el teclado, desde su menú «Mover a…». El tablero nunca mueve solo: `onMove(card, column)` le pide el cambio a
  la app, que guarda y recarga; `canDrop` dice qué columnas aceptan una tarjeta y el resto se atenúa al arrastrar.
  Columnas con `count` (total del servidor), `tone` y `hint`; en el teléfono se desplaza de lado.
- **`ConversationView`**: una conversación como se lee en un chat: lo recibido a la izquierda, lo enviado a la
  derecha, notas y eventos al centro, separadores por día, hora y estado de cada mensaje, adjuntos. Abre en el último
  mensaje y sigue los nuevos mientras quien lee esté abajo; «Ver mensajes anteriores» con `onLoadOlder`. Nada del texto
  se interpreta como HTML.
- **`DateTimeInput` / `DateTimeField`**: un instante (ISO en UTC, lo que guarda la API) leído como fecha y hora en una
  zona: la de la persona o la que se indique (`timeZone`, p. ej. la del cliente). Si la zona no es la de quien edita,
  la ayuda la nombra. `step` en minutos. `useAppForm` ya lo trae: `<f.DateTimeField label="Cita" timeZone={zona} />`.
- **`civilFromInstant`, `instantFromCivil`, `zoneOffsetMinutes`**: el paso entre un instante y fecha + hora en una
  zona, con horario de verano resuelto (pruebas en `lib/zoned.test.ts`).
- **`MarkdownView`** y **`parseMarkdown`**: lectura segura de Markdown (títulos, párrafos, listas, citas, código,
  tablas, negrita, cursiva, enlaces http/https/mailto) construida con elementos de React, nunca HTML del texto.
- Playground: página «Tableros y conversaciones».

## v0.7.3 — 2026-11-07

- **`Facts`**: los datos de un registro en su detalle (`<dl>`): leyenda a la izquierda, valor a la derecha, «—» cuando
  falta. `num` alinea cifras, `mono` parte un código largo (un hash) en cualquier punto, `wide` ocupa las dos columnas
  de `columns={2}`. Playground: «Paneles».
- **`SelectOption.help`**: `RadioField` y `CheckboxesField` muestran una línea de ayuda bajo cada opción que la trae
  (qué significa elegirla: el alcance de un rol, el efecto de un modo). La ayuda queda fuera del `<label>` y se
  enlaza con `aria-describedby`: la opción conserva su nombre corto.
- **El asterisco de obligatorio no se lee.** `content: " *" / ""` le da texto alternativo vacío: el nombre accesible
  del campo es «Nombre», no «Nombre *».
- **`FileField`**: un archivo como valor del formulario (`File | null`), con `accept`, `required` y el error bajo el
  campo como los demás; para importaciones y adjuntos sin un `form.Field` hecho a mano.
- **El `Drawer` cubre la pantalla del teléfono.** Llevaba `relative` y `fixed` a la vez y ganaba `relative`: en 390 px
  el panel quedaba en el flujo, al lado de la grilla, y la página se corría de lado.

## v0.7.2 — 2026-11-07

- **`ThemedFrame`**: un `<iframe>` del mismo origen que sigue el skin y el modo de la app, en vivo. La página incrustada
  (una guía, un documento) solo tiene que estar tokenizada (colores y familias como variables en `:root`); `map` dice
  qué token del kit toma cada variable (`{"--bg": "--paper", "--fg": "--ink", "--display": "--font-display"}`), el
  marco le pasa `data-theme`/`data-skin`/`data-density` y las fuentes autoalojadas del kit. Sola, la página conserva su
  aspecto. Exporta también `themeCss`, `fontsCss` y `subscribeTheme`. Playground: página «Marco».

## v0.7.1 — 2026-11-07

- **El panel lateral cabe entero.** La tarjeta de `ServerGrid`/`DataGrid` encoge al lado de un `Drawer` (`min-w-0`) y sus
  filas se desplazan dentro; antes una tabla ancha empujaba el panel fuera de la pantalla y la página se corría de lado.
- **Los menús del rail se ven.** Con el rail colapsado, el menú de un grupo flota en una capa fija junto a su botón; la
  barra lateral desplazable lo recortaba y quedaba detrás de la página.

## v0.7.0 — 2026-11-07

Lo que faltaba para que una app luzca y se use como los artboards del diseño, y el método para repetirlo en
cualquier repo. Peer nuevo exacto: `@tanstack/react-hotkeys` 0.20.0 (`bun add` en la app). Lo que cambia para una app:

- **Atajos sobre TanStack Hotkeys.** `useShortcut`, `Kbd`, `KeyHint`, `useShortcutsList` siguen igual por fuera;
  por dentro registran en `@tanstack/react-hotkeys`. Novedades: un `Dialog` o un `Drawer` abierto es un scope
  exclusivo (las teclas de la página se suspenden; `Ctrl K` y `?` siguen porque son `global: true`), `target` para
  teclas que solo valen con el foco dentro de un elemento (el `Form` ya lo usa: Ctrl/⌘ ⏎ y Esc salen del
  `onKeyDown`), `toHotkey("mod+k")` traduce el texto del kit a la gramática de TanStack. `APP_SCOPE` exportado.
- **Grilla profesional.** Flechas de orden siempre visibles (iconos, acento al ordenar); arrastrar el encabezado
  reordena columnas (eventos nativos → `setColumnOrder`; Alt ← → con el teclado); menú por columna (ordenar, fijar,
  ajustar ancho, ocultar, restablecer); doble clic en el separador ajusta al contenido; `rowActions` dibuja la
  columna «⋯» fija a la derecha y sus teclas (F2, D, Supr) actúan sobre la fila enfocada; Espacio marca la fila,
  PgUp/PgDn cambian de página; `loading` (filas esqueleto), `error` + `onRetry`, `empty` acepta `{title, body,
  action}`; botón «Compacta/Cómoda» en la barra; `SearchBox` (lupa + «/»); `createKeys` añade «N nuevo» a la pista;
  `meta.code` pinta el código en mono y acento 2; `configureGridStorage` para guardar la disposición en el servidor
  por persona; `moveColumn` exportado. Las fichas de filtro leen «campo **valor**».
- **Overlays.** `Menu`/`MenuList`/`useMenu` (roving focus, Esc, items con icono, tecla, peligro, marcado);
  `Tooltip`; `ConfirmProvider` (lo monta `AppShell`) + `useConfirm()` → promesa con `confirmed` y `reason`;
  `Drawer` (panel lateral de 380 px redimensionable, Esc, scope de teclas, pantalla completa en el teléfono) con
  `DrawerActions` y `SavedAt` («Guardado hace 2 min»); `Dialog` recibe `size` (sm/md/lg/xl), `initialFocus` y
  `description`.
- **Formularios.** `DateField` y `MonthField` (valor `YYYY-MM-DD`; se escribe en el formato de la persona, el ISO
  siempre vale, calendario con teclado y «Hoy», nativo en el teléfono); `RecordField`/`RecordPicker` (lookup de
  registros con búsqueda en el servidor, «Buscar más…» con grilla, «Crear «texto»…», enlace al registro elegido,
  texto libre opcional); `useDirtyGuard(form, onClose)`; `FIELD_COMPONENTS` exportado con los campos nuevos.
- **Fechas y locale.** `lib/preferences.ts` (`setPreferences`, `usePreferences`, `DATE_FORMATS`): locale, formato
  de fecha, zona horaria y moneda de la persona (la app las carga de su API). `formatDate` sigue las preferencias
  (por defecto `YYYY-MM-DD`: antes `dd/mm/yyyy` fijo), y llegan `formatDateTime` en la zona, `formatDateShort`,
  `formatTime`, `formatRelative`, `formatNumber`, `formatMoney`, `formatPercent`, `todayIso()` (el día de la
  empresa, nunca UTC), `civilDate`, `addDays`, `parseDateInput`. `formatDecimal` respeta el locale.
- **Navegación.** `useBreadcrumb({label, siblings})` añade el registro a las migas (el último tramo copia su
  enlace y despliega vecinos); `useBreadcrumbTrail`; `PageHeader back` dibuja «← Lista» desde las migas;
  `RecordLink` (código en `.code` + nombre); `rememberListSearch`/`listReturnSearch` para volver a la lista con sus
  filtros.
- **Botoneras.** `ActionBar` (peligro a la izquierda, primario último), `rowActionItems({onOpen, onEdit,
  onDuplicate, onDelete, extra})` con los verbos, iconos y teclas estándar, `TenantMenu` para la empresa en uso.
- **Detalles del artboard.** Iconos nuevos (flechas, plus, edit, trash, copy, filter, download, pin, drag, user,
  logout, info, warning…: la grilla ya no usa glifos Unicode); `Badge dot` y `Light` (punto que brilla donde el
  skin lo pide: `--led-glow`, Cockpit); LED en `KpiCard`; `kbd-on-accent` para teclas dentro de un botón primario;
  clases `.code`, `.record-link`, `.led`, `.prose-narrow`; movimiento solo como respuesta (`dialog-in`,
  `drawer-in`, `tooltip-in`, `row-out`) y apagado con reduced-motion; `Chip tone` (filtro con borde, valor en
  tinte); `EmptyState` con cuerpo a 65ch y acción; `GridSkeleton`, `LoadError`.
- **Método replicable.** `skills/anexa-ui/SKILL.md` (viaja en el paquete) con sus referencias: composición de
  pantallas, grilla, formularios, navegación, fechas, teclas, escritura, auditoría, crítica con capturas,
  accesibilidad, checklist. `CLAUDE.md` del repo. `docs/DISENO.md` con los tokens y detalles de cada skin.
- Textos nuevos `ui.*`, `grid.*`, `form.saved*`, `shortcuts.list*`.
- Lo que dejó la adopción en Omnipax (e2e en verde): los menús («⋯» de fila, encabezado, exportar) flotan en una
  capa fija sobre su botón (una celda fija ya no los recorta ni las filas de abajo los tapan) y se cierran al
  desplazar; las teclas dibujadas junto a un botón (`KeyHint`, diálogo de confirmación, menús, paleta) no forman parte
  de su nombre accesible («Enviar», no «Enviar ⏎»); un `Dialog` cerrado no tiene nombre y «Buscar más…» solo existe
  abierto (una búsqueda por etiqueta de un campo no los encuentra); el botón del menú de columna se llama «Opciones
  de columna»; `formatDateTime` escribe el día en el formato de la persona y la hora en 24 h; `SearchBox` recibe
  `label` y se exporta; la × y Esc de un `Drawer` pasan por el `useDirtyGuard` del formulario que contiene
  (`useDrawerGuard`); «volver» a una lista conserva sus filtros; solo el tramo de un registro se pinta como código;
  `KpiCard` pierde el borde de color (el LED dice el tono); una tarjeta de grilla en el teléfono omite campos vacíos;
  el punto de pendientes del rail es un LED.

Cambios que una app debe mirar: `formatDate` ya no devuelve `dd/mm/yyyy` salvo que la persona (o la empresa) lo
elija; `Chip` cambia de aspecto (filtro) salvo `tone="value"`; la columna `_actions` aparece al pasar `rowActions`;
el `Form` ya no captura `onKeyDown` (las teclas llegan por el registro). `FIELD_COMPONENTS` de `fields.tsx` pasa a
llamarse `BASE_FIELD_COMPONENTS`; el completo se exporta desde el índice.

## v0.6.1 — 2026-11-07

- **Un solo scroll.** En escritorio el marco es la ventana: la cabecera, el menú y la barra de estado se quedan quietos
  y solo la página se desplaza (`main`). Antes se desplazaba el documento entero: el menú se iba y la barra de estado
  pegajosa tapaba el paginador de una grilla. En el teléfono sigue desplazándose el documento.
- **`fill` en `ServerGrid` y `DataGrid`**: la tarjeta toma la altura que la página le deja (la página es
  `flex h-full flex-col`) y las filas se desplazan dentro, con la barra de herramientas y el paginador siempre a la
  vista; reemplaza a `maxHeight="calc(100vh - 13rem)"`.

## v0.6.0 — 2026-11-07

La composición de las pantallas, como en los artboards del diseño:

- **`PageHeader`**: la barra de título de una pantalla (nombre en la fuente de display, contexto al lado, acciones a la
  derecha y una segunda fila para pestañas o filtros).
- **Migas en la cabecera** (`Breadcrumbs`, exportado): con el menú al lado, la cabecera muestra «Sección / Pantalla» a
  la izquierda, calculado desde `sections` y la ruta.
- **Monograma**: el rail y la barra lateral abren con la marca (`mark` de `AppShell`, por defecto la inicial de `name`)
  en una caja del acento; ancha, al lado va el nombre. `NavMenu` recibe `brand`.
- **La grilla es una tarjeta**: `ServerGrid` y `DataGrid` dibujan una sola superficie con la barra de herramientas
  arriba, las filas y el paginador abajo (con la pista de teclas «↑ ↓ fila · ⏎ abrir» en pantallas anchas); una lista
  vacía muestra un `EmptyState` dentro. `GridTable` acepta `bare`; `Pager` acepta `hint`.

## v0.5.2 — 2026-11-07

- El menú de tema ya no cambia el skin al pasar el puntero (ni al enfocar con el teclado): la pantalla saltaba de skin
  antes de hacer clic. La muestra de colores de cada opción es la vista previa; el skin cambia solo al elegirlo.
  `previewSkin` sigue exportado para el playground o una galería.

## v0.5.1 — 2026-11-07

- `package.json` volvía a ser JSON válido: la v0.5.0 terminaba con un `\n` literal tras la llave. Bun lo instalaba igual,
  pero `tsc` no leía el `exports` y la app no resolvía `@anexa/ui` al compilar la imagen. Sin otros cambios.

## v0.5.0 — 2026-11-07

Formularios completos y registros sobre TanStack Store. Nuevos peers exactos: `@tanstack/store` y
`@tanstack/react-store` 0.11.2 (`bun add` en la app).

- **Campos.** `TextField` acepta `type` (`text`, `email`, `url`, `password`, `date`, `month`, `search`, `tel`),
  `placeholder`, `autoComplete`, `maxLength`, `inputMode`, `transform` (p. ej. mayúsculas) y `title`; `NumberField`
  acepta `unit`, `min`, `max`, `step`, `placeholder` y `decimal` (texto con coma o punto, sin flechas); `TextareaField`
  acepta `rows`, `placeholder`, `maxLength`; `SelectField` recibe `options: SelectOption[]` y `empty` (la opción
  vacía). Nuevos `RadioField` y `CheckboxesField` (valor `string[]`). Todos aceptan `help`, `required`, `disabled`,
  `wide` y `className`.
- **Validación.** `required` (exportado) para `validators={{ onSubmit: required }}`: vacío, solo espacios o arreglo
  vacío → «Obligatorio».
- **`Form`** valida primero lo nativo (`required`, `min`, `type="email"`… de controles propios de la app que sigan dentro) con
  `reportValidity` y luego envía por TanStack; los campos del kit ponen `aria-required`, no el atributo, para que sus
  mensajes no compitan con las burbujas del navegador. El asterisco de obligatorio se dibuja con CSS
  (`.label[data-required]::after`): el texto de la etiqueta sigue siendo solo el nombre del campo. Ctrl/⌘ ⏎ pasa por `requestSubmit`, el mismo camino. Recibe `id` y `title`; `SubmitButton` recibe `pendingLabel`, `keys` y `form` (el `id` de un `Form`
  que vive en otra parte, para el pie de un diálogo). `FormError` muestra el error del servidor que `submitError`
  no pudo asignar a un campo.
- **Atajos y paleta.** El registro de atajos y el de comandos (y el estado abierto de la paleta) pasan a
  `@tanstack/store`, leídos con `useStore`: se acaban los suscriptores a mano y los bucles de render que producían.

## v0.4.1 — 2026-11-07

- Los grupos del rail ya no llevan `aria-label`: su nombre va como texto solo para lectores de pantalla (y `title`),
  así una consulta por etiqueta («Producto») encuentra solo el campo del formulario que se llama así y no el menú.
- El botón de búsqueda del teléfono toma su nombre del catálogo (`ui.search`).

## v0.4.0 — 2026-11-07

Seis skins conmutables en vivo, primitivas de escritorio y formularios. Rompe la API de 0.3 en estos puntos:

- **Paletas → skins.** `PALETTES`, `applyPalette`, `currentPalette`, `DEFAULT_PALETTE` y las claves `theme.palette.*`
  desaparecen. En su lugar: `SKINS` (`cockpit`, `ledger`, `terminal`, `studio`, `blueprint`, `classic`),
  `applySkin`, `currentSkin`, `DEFAULT_SKIN` (cockpit), `previewSkin`, más `DENSITIES`/`applyDensity` y
  `applyShowKeys`. `anexa_palette` guardado en el navegador se migra a `anexa_skin = classic` (`migrateLegacyPalette`,
  que `applyStoredTheme` y el `index.html` de referencia ya llaman). El modo por defecto es el nativo del skin
  (`SKIN_MODE`), no «claro».
- **`index.html`.** Debe aplicar `data-skin`, `data-theme`, `data-density` y `data-keys` antes del primer pintado:
  snippet en `docs/ADOPCION.md`.
- **`AppShell`.** `nav` es opcional: con `sections` (`NavSection[]`) el shell dibuja el menú, alimenta la paleta de
  comandos y las pestañas del teléfono. Nuevos `layout` (`top` | `rail` | `sidebar`, por defecto el del skin) y
  `commands`. Monta `ShortcutProvider` y `CommandPalette`.
- **`NavSection`.** `links` pasa a opcional; `items: NavItem[]` (label, to, search, icon, count, keys) es la forma
  recomendada: la necesitan el rail, la barra lateral, las pestañas y la paleta.
- **Alturas y radios por token.** `h-7`, `rounded`, etc. de los controles pasaron a `var(--control-h)`,
  `var(--radius-*)`; `controls.ts` incluye las nuevas clases. Las filas de las grillas leen `--row-h` / `--row-h-lg`.
- **Fuentes autoalojadas** (`src/styles/fonts/*.woff2`): `installFonts()` las registra; `main.tsx` lo llama (el
  `AppShell` también). `@anexa/ui/styles.css` trae tokens y skins, no fuentes.
- **Peer nuevo:** `@tanstack/react-form` 1.33.5.

Nuevo:

- Skins: `src/styles/base.css` (tokens estructurales, densidad, movimiento) + `src/styles/skins/*.css`; guardia de
  contraste `src/theme.test.ts` sobre 6 skins × 2 modos.
- Atajos: `ShortcutProvider`, `useShortcut` (combos y acordes `g q`), `Kbd`, `KeyHint`, diálogo `?`.
- Paleta de comandos: `CommandPalette` (Ctrl/⌘ K), `registerCommands`, `useCommands`, `CommandButton`,
  `openCommandPalette`, búsqueda difusa (`fuzzyFilter`).
- Formularios: `useAppForm` con `TextField`, `NumberField`, `SelectField`, `CheckboxField`, `TextareaField`,
  `ComboField`, `PercentField`, `SchemaField`; `Form` (Ctrl/⌘ ⏎ envía, Esc cancela), `SubmitButton`, `CancelButton`,
  `FormError`, `FormActions`; `submitError` reparte el `ApiError` por campo.
- Layout: `Toolbar`/`ToolbarDivider` (las grillas lo usan), `SplitPane` redimensionable con teclado, `ThemeMenu`
  con vista previa de los skins, iconos genéricos (`home`, `search`, `settings`, …).
- `useHtmlAttribute`, `useTokenPx` para leer el tema desde React; `appDefaults` para el default por empresa o build.
- Playground: `bun run playground` (http://localhost:5190).

## v0.3.0

Primera versión publicada: los componentes de Omnipax tal cual, con `extendMessages`, `registerErrorMessages` y
`StatusBar` con `health`.
