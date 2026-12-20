import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, RouterProvider, createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import type { SortingState } from "@tanstack/react-table";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { Histogram, Sparkline, StackedLights, TimeSeries } from "../src/charts";
import { SmartHelpDrawer, SmartHelpProvider, SmartHelpTrigger } from "../src/smart-help";
import { playgroundHelp } from "./smart-help-catalog";
import {
  ActionBar,
  AppShell,
  Badge,
  ConnectionStatus,
  DeviceStatus,
  DocumentPreview,
  LineEntryGrid,
  LiveReadout,
  PrintBadge,
  ShortcutBar,
  linkStateOf,
  type EntryColumn,
  type ReadoutState,
  Drawer,
  DrawerActions,
  Light,
  Menu,
  PageHeader,
  ThemedFrame,
  RecordLink,
  Tooltip,
  formatDate,
  formatMoney,
  formatNumber,
  rowActionItems,
  useBreadcrumb,
  useConfirm,
  useDirtyGuard,
  Chip,
  ComboBox,
  ConversationView,
  DateTimeInput,
  MarkdownView,
  TokenEditor,
  StageBoard,
  DataGrid,
  ServerGrid,
  TimeInput,
  Timeline,
  Dialog,
  EmptyState,
  Facts,
  Field,
  Form,
  Help,
  KeyHint,
  KpiCard,
  Panel,
  PercentInput,
  ProgressBar,
  Skeleton,
  SplitPane,
  Stat,
  StatusBar,
  Stepper,
  Table,
  Tabs,
  Toolbar,
  TreeView,
  applyStoredTheme,
  buttonClass,
  cellClass,
  dangerClass,
  extendMessages,
  inputClass,
  primaryClass,
  submitError,
  t,
  tabBarClass,
  tabClass,
  useAppForm,
  useShortcut,
  useToast,
  type GridColumn,
  type NavSection,
  type TreeNode,
} from "../src/index";
import { ApiError } from "../src/lib/api";
import "./index.css";

// The playground: every component of the kit on a few screens, under the shell, so a skin, mode, density or layout
// chosen in the theme menu shows itself on everything at once. Texts are the kit's plus a handful registered here.

extendMessages("es-CO", {
  "app.name": "Anexa UI",
  "pg.home": "Inicio",
  "pg.flows": "Tableros y conversaciones",
  "pg.station": "Puesto de trabajo",
  "pg.sales": "Comercial",
  "pg.quotations": "Cotizaciones",
  "pg.requests": "Solicitudes",
  "pg.messages": "Mensajes",
  "pg.product": "Producto",
  "pg.products": "Productos",
  "pg.catalog": "Catálogo",
  "pg.costs": "Costos y precios",
  "pg.models": "Modelos de costos",
  "pg.simulations": "Simulaciones",
  "pg.admin": "Administración",
  "pg.members": "Miembros",
  "pg.settings": "Configuración",
  "pg.form": "Formulario",
  "pg.panels": "Paneles",
  "pg.patterns": "Patrones",
  "pg.frame": "Marco",
  "pg.cases": "Casos",
});

applyStoredTheme();

type Quotation = { code: string; customer: string; product: string; quantity: number; price: string; index: string; light: "green" | "yellow" | "red"; status: string; date: string };

const LIGHT_TONE = { green: "ok", yellow: "warn", red: "bad" } as const;
const STATUS_TONE: Record<string, "ok" | "warn" | "bad" | "quiet" | "neutral"> = { Aprobada: "ok", "En aprobación": "warn", Rechazada: "bad", Borrador: "quiet", Enviada: "neutral" };

const customers = ["Cartones del Norte", "Alimentos La Cosecha", "Vidriería Andina", "Lácteos del Valle", "Ferretería Central", "Textiles Sur", "Flores de Exportación", "Químicos Boreal"];
const products = ["Caja RSC 400×300×250", "Bandeja 600×400×120", "Caja RSC 350×350×350", "Separador 580×380", "Caja troquelada 300×200×150", "Caja RSC 600×400×400", "Caja 1000×400×150", "Caja RSC 500×300×300"];
const statuses = ["Aprobada", "En aprobación", "Borrador", "Aprobada", "Enviada", "En aprobación", "Aprobada", "Rechazada"];
const ROWS: Quotation[] = Array.from({ length: 160 }, (_, i) => {
  const index = (0.9 + ((i * 37) % 40) / 100).toFixed(2);
  const light = Number(index) >= 1.1 ? "green" : Number(index) >= 1 ? "yellow" : "red";
  return {
    code: `COT-${1200 - i}`,
    customer: customers[i % customers.length]!,
    product: products[(i * 3) % products.length]!,
    quantity: 1000 + ((i * 731) % 19) * 1000,
    price: String(400 + ((i * 97) % 31) * 100),
    index,
    light,
    status: statuses[(i * 5) % statuses.length]!,
    date: `${String(1 + (i % 28)).padStart(2, "0")} nov`,
  };
});

const COLUMNS: GridColumn<Quotation>[] = [
  { id: "code", header: "Código", accessorKey: "code", size: 110, cell: (c) => <span className="num text-[var(--accent)]">{c.getValue<string>()}</span> },
  { id: "customer", header: "Cliente", accessorKey: "customer", size: 200 },
  { id: "product", header: "Producto", accessorKey: "product", size: 220 },
  { id: "quantity", header: "Cantidad", accessorKey: "quantity", size: 100, meta: { align: "right" }, cell: (c) => c.getValue<number>().toLocaleString("es-CO") },
  { id: "price", header: "Precio", accessorKey: "price", size: 100, meta: { align: "right" }, cell: (c) => `$ ${Number(c.getValue<string>()).toLocaleString("es-CO")}` },
  { id: "index", header: "Índice", accessorKey: "index", size: 80, meta: { align: "right" } },
  { id: "light", header: "Semáforo", accessorKey: "light", size: 110, cell: (c) => <Badge tone={LIGHT_TONE[c.getValue<Quotation["light"]>()]}>{t(`charts.light.${c.getValue<string>()}`)}</Badge> },
  { id: "status", header: "Estado", accessorKey: "status", size: 130, cell: (c) => <Badge tone={STATUS_TONE[c.getValue<string>()] ?? "neutral"}>{c.getValue<string>()}</Badge> },
  { id: "date", header: "Fecha", accessorKey: "date", size: 80 },
];

const sections: NavSection[] = [
  {
    id: "sales",
    label: t("pg.sales"),
    icon: "quotes",
    paths: ["/quotations", "/requests", "/messages"],
    count: 3,
    items: [
      { label: t("pg.quotations"), to: "/quotations", icon: "quotes", keys: "g q" },
      { label: t("pg.requests"), to: "/requests", icon: "tasks", count: 3, keys: "g s" },
      { label: t("pg.messages"), to: "/messages", icon: "messages" },
    ],
  },
  { id: "product", label: t("pg.product"), icon: "box", paths: ["/products", "/catalog"], items: [{ label: t("pg.products"), to: "/products", icon: "box" }, { label: t("pg.catalog"), to: "/catalog", icon: "list" }] },
  { id: "costs", label: t("pg.costs"), icon: "chart", paths: ["/models", "/form"], items: [{ label: t("pg.models"), to: "/models", icon: "model" }, { label: t("pg.form"), to: "/form", icon: "draft", keys: "g f" }] },
  { id: "admin", label: t("pg.admin"), icon: "settings", paths: ["/panels", "/members", "/patterns", "/frame", "/flows", "/station", "/cases"], items: [{ label: t("pg.station"), to: "/station", icon: "keyboard" }, { label: t("pg.panels"), to: "/panels", icon: "grid" }, { label: t("pg.flows"), to: "/flows", icon: "messages" }, { label: t("pg.members"), to: "/members", icon: "users" }, { label: t("pg.patterns"), to: "/patterns", icon: "draft", keys: "g t" }, { label: t("pg.frame"), to: "/frame", icon: "folder" }, { label: t("pg.cases"), to: "/cases", icon: "tasks" }] },
];

const CUSTOMERS = customers.map((name, index) => ({ id: String(index + 1), code: `CLI-${100 + index}`, label: name, hint: index % 2 ? "30 días" : "Contado" }));
const searchCustomers = async (text: string) => CUSTOMERS.filter((item) => `${item.code} ${item.label}`.toLowerCase().includes(text.toLowerCase()));

/** The list + side panel composition of the design: the grid stays, the record opens at the right. */
function PatternsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Quotation | null>(null);
  const [creating, setCreating] = useState(false);
  const [rows, setRows] = useState(ROWS.slice(0, 40));
  useBreadcrumb(editing ? { label: editing.code, siblings: rows.slice(0, 5).map((row) => ({ label: row.code, to: "/patterns" })) } : null);
  useShortcut("n", () => setCreating(true), { description: t("shortcuts.listNew"), group: "list" });
  const remove = (row: Quotation) => {
    setRows((all) => all.filter((item) => item.code !== row.code));
    toast({ tone: "info", title: t("ui.deletedName", { name: row.code }), action: { label: t("ui.undo"), run: () => setRows((all) => [row, ...all]) } });
  };
  const columns: GridColumn<Quotation>[] = [
    { id: "code", header: "Código", accessorKey: "code", size: 110, meta: { code: true }, cell: (c) => <RecordLink to="/patterns" code={c.getValue<string>()} /> },
    ...COLUMNS.slice(1, 3),
    { id: "quantity", header: "Cantidad", accessorKey: "quantity", size: 100, meta: { align: "right" }, cell: (c) => formatNumber(c.getValue<number>()) },
    { id: "price", header: "Precio", accessorKey: "price", size: 110, meta: { align: "right" }, cell: (c) => formatMoney(c.getValue<string>()) },
    { id: "light", header: "Semáforo", accessorKey: "light", size: 110, cell: (c) => <Light tone={LIGHT_TONE[c.getValue<Quotation["light"]>()]}>{t(`charts.light.${c.getValue<string>()}`)}</Light> },
    { id: "status", header: "Estado", accessorKey: "status", size: 130, cell: (c) => <Badge dot tone={STATUS_TONE[c.getValue<string>()] ?? "neutral"}>{c.getValue<string>()}</Badge> },
    { id: "date", header: "Fecha", size: 110, accessorFn: (row) => row.date, cell: () => formatDate("2026-11-05") },
  ];
  return (
    <div className="flex h-full flex-col gap-3">
      <PageHeader
        title={t("pg.patterns")}
        subtitle={`${rows.length} este mes · 7 esperan aprobación`}
        actions={
          <ActionBar>
            <Tooltip text="Importa cotizaciones desde un archivo de Excel.">
              <button type="button" className={buttonClass}>
                Importar
              </button>
            </Tooltip>
            <Menu label="Más acciones" items={[{ id: "a", label: "Exportar todo", icon: "download", run: () => undefined }, { id: "b", label: "Archivar aprobadas", icon: "folder", separator: true, danger: true, run: () => undefined }]}>
              {t("ui.more")}
            </Menu>
            <button type="button" onClick={() => setCreating(true)} className={`${primaryClass} flex items-center gap-1.5`}>
              Nueva cotización <KeyHint keys="n" className="kbd-on-accent" />
            </button>
          </ActionBar>
        }
      />
      <div className="flex min-h-0 flex-1 gap-[var(--gap)]">
        <DataGrid
          grid="pg-patterns"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.code}
          empty={{ title: "Aún no hay cotizaciones", body: "Crea la primera desde «Nueva cotización» o con la tecla N.", action: <button type="button" onClick={() => setCreating(true)} className={primaryClass}>Nueva cotización</button> }}
          search
          pageSize={25}
          fill
          createKeys
          onOpen={(row) => setEditing(row)}
          isActive={(row) => editing?.code === row.code}
          rowActions={(row) =>
            rowActionItems({
              onOpen: () => setEditing(row),
              onEdit: () => setEditing(row),
              onDuplicate: () => toast({ tone: "ok", title: `Se duplicó ${row.code}` }),
              onDelete: () => remove(row),
              extra: [{ id: "send", label: "Enviar a aprobación", icon: "send", run: () => void confirm({ title: "Enviar a aprobación", body: `${row.code} pasa a quien aprueba en Comercial. Tú no podrás aprobarla: la firma la pone otra persona.`, confirmLabel: "Enviar" }).then(({ confirmed }) => confirmed && toast({ tone: "ok", title: `Enviada ${row.code}` })) }],
            })
          }
        />
        <Drawer id="pg-quotation" open={Boolean(editing) || creating} title={editing ? `${editing.code} · ${editing.customer}` : "Nueva cotización"} subtitle={editing ? "rev 3" : undefined} onClose={() => (setEditing(null), setCreating(false))}>
          <QuotationForm key={editing?.code ?? "new"} quotation={editing} onClose={() => (setEditing(null), setCreating(false))} />
        </Drawer>
      </div>
    </div>
  );
}

function QuotationForm({ quotation, onClose }: { quotation: Quotation | null; onClose: () => void }) {
  const toast = useToast();
  const form = useAppForm({
    defaultValues: { customer: quotation ? "2" : "", quantity: quotation ? String(quotation.quantity) : "", term: "30", margin: "12", currency: "COP", validUntil: "", notes: "" },
    onSubmit: async () => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      toast({ tone: "ok", title: quotation ? `Se guardó ${quotation.code}` : "Cotización creada" });
      onClose();
    },
  });
  const close = useDirtyGuard(form, onClose);
  return (
    <Form form={form} onCancel={() => void close()} className="flex flex-col gap-3">
      <form.AppField name="customer" children={(f) => <f.RecordField label="Cliente" required noun="cliente" search={searchCustomers} initial={CUSTOMERS[1]} recordLink={() => ({ to: "/patterns" })} onCreate={async (text) => ({ id: "new", code: "CLI-NEW", label: text })} more={{ title: "Buscar cliente", columns: [{ id: "code", header: "Código", accessorKey: "code", size: 110, meta: { code: true } }, { id: "label", header: "Nombre", accessorKey: "label", size: 260 }, { id: "hint", header: "Plazo", accessorKey: "hint", size: 110 }] }} />} />
      <div className="grid grid-cols-2 gap-3">
        <form.AppField name="quantity" children={(f) => <f.NumberField label="Cantidad" unit="und" required />} />
        <form.AppField name="term" children={(f) => <f.SelectField label="Plazo de pago" options={[{ value: "0", label: "Contado" }, { value: "30", label: "30 días" }, { value: "60", label: "60 días" }]} />} />
        <form.AppField name="margin" validators={{ onChange: ({ value }) => (Number(value) < 8 ? "El margen no puede ser menor que 8 %." : undefined) }} children={(f) => <f.NumberField label="Margen" unit="%" required />} />
        <form.AppField name="currency" children={(f) => <f.SelectField label="Moneda" options={[{ value: "COP", label: "COP" }, { value: "USD", label: "USD" }]} />} />
        <form.AppField name="validUntil" children={(f) => <f.DateField label="Válida hasta" />} />
      </div>
      <form.AppField name="notes" children={(f) => <f.TextareaField label="Observaciones" help="Las ve el cliente en el documento." rows={3} />} />
      <form.AppForm>
        <form.FormError />
        <DrawerActions savedAt={quotation ? Date.now() - 120_000 : null}>
          <form.CancelButton onClick={() => void close()} />
          <form.SubmitButton label={quotation ? "Guardar cambios" : "Crear cotización"} />
        </DrawerActions>
      </form.AppForm>
    </Form>
  );
}

const health = {
  liveness: async () => ({ status: "ok", service: "playground", version: "0.4.0", commit: "design/v0.4", environment: "dev" }),
  readiness: async () => ({ status: "ok", database: "ok" as const, schema_revision: "0026" }),
};

function HomePage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">{t("pg.quotations")}</h1>
      <div className="grid gap-3 md:grid-cols-4">
        <KpiCard label="Cotizaciones del mes" value="128" detail="+12 % frente a octubre" icon="quotes" tone="attention" to="/quotations" />
        <KpiCard label="Índice promedio" value="1,12" detail="meta 1,10" icon="index" to="/quotations" />
        <KpiCard label="Esperan aprobación" value="7" detail="2 vencen hoy" icon="approval" tone="risk" to="/requests" />
        <KpiCard label="Semáforo en verde" value="82 %" detail="+4 puntos" icon="running" to="/quotations" />
      </div>
      <div className="flex flex-wrap gap-3">
        <Stat label="Precio promedio" value="2310.5" before="2250" delta="60.5" tone="up-bad" digits={1} suffix="COP" />
        <Stat label="Índice" value="1.12" before="1.10" beforeLabel="target" delta="0.02" tone="up-good" />
        <Stat label="Opciones" value="2800" digits={0} hint="Línea base «Hoy»" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Panel title="Semáforo de las opciones">
          <StackedLights base={{ red: 200, yellow: 420, green: 2180 }} run={{ red: 160, yellow: 340, green: 2300 }} />
        </Panel>
        <Panel title="Índice, últimos 30 días">
          <Histogram buckets={[-3, -2, -1, 0, 1, 2, 3, 4].map((change) => ({ change: String(change), options: [12, 40, 160, 520, 900, 620, 300, 90][change + 3]! }))} />
        </Panel>
      </div>
    </div>
  );
}

function GridPage({ title }: { title: string }) {
  const [tab, setTab] = useState<"all" | "mine">("all");
  const toast = useToast();
  const [open, setOpen] = useState<Quotation | null>(null);
  useShortcut("n", () => toast({ tone: "info", title: "Nueva cotización", body: "Aquí abriría el formulario." }), { description: "Nueva cotización", group: "actions" });
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold">{title}</h1>
        <span className="text-[var(--muted)]">128 este mes · 7 esperan aprobación</span>
        <div className="ml-auto flex gap-2">
          <button type="button" className={buttonClass}>
            Importar
          </button>
          <button type="button" onClick={() => toast({ tone: "ok", title: "Terminó «Hoy»", body: "Línea base · 2.800 cotizaciones", action: { label: "Ver resultados", run: () => undefined } })} className={`${primaryClass} flex items-center`}>
            Nueva cotización
            <KeyHint keys="n" />
          </button>
        </div>
      </div>
      <div className={tabBarClass}>
        <button type="button" onClick={() => setTab("all")} className={tabClass(tab === "all")}>
          Todas
        </button>
        <button type="button" onClick={() => setTab("mine")} className={tabClass(tab === "mine")}>
          Mías
        </button>
      </div>
      <DataGrid
        grid="playground-quotations"
        rows={tab === "all" ? ROWS : ROWS.slice(0, 12)}
        columns={COLUMNS}
        getRowId={(row) => row.code}
        empty="Sin cotizaciones"
        search
        pageSize={50}
        exportName="cotizaciones"
        onOpen={setOpen}
        maxHeight="60vh"
        toolbar={
          <>
            <Chip onRemove={() => undefined}>Estado: En aprobación, Aprobada</Chip>
            <Chip>Semáforo: todos</Chip>
          </>
        }
      />
      <Dialog open={open !== null} title={open ? `${open.code} · ${open.customer}` : ""} onClose={() => setOpen(null)} footer={<button type="button" onClick={() => setOpen(null)} className={primaryClass}>Cerrar</button>}>
        {open && (
          <Table head={["Campo", "Valor"]}>
            <tr>
              <td className={cellClass}>Producto</td>
              <td className={cellClass}>{open.product}</td>
            </tr>
            <tr>
              <td className={cellClass}>Cantidad</td>
              <td className={`${cellClass} num`}>{open.quantity.toLocaleString("es-CO")}</td>
            </tr>
            <tr>
              <td className={cellClass}>Índice</td>
              <td className={`${cellClass} num`}>{open.index}</td>
            </tr>
          </Table>
        )}
      </Dialog>
    </div>
  );
}

function FormPage() {
  const toast = useToast();
  const form = useAppForm({
    defaultValues: { customer: "Alimentos La Cosecha S.A.S.", quantity: "4500", term: "30", margin: "7.5", currency: "COP", notes: "Entrega parcial la primera semana.", urgent: false, tags: [] as string[] },
    onSubmit: async ({ value }) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (Number(value.margin) < 8) {
        submitError(form, new ApiError(422, "margin_too_low", { field: "margin" }));
        return;
      }
      if (value.customer.toLowerCase().includes("boreal")) {
        submitError(form, new ApiError(409, "stale_value"));
        return;
      }
      toast({ tone: "ok", title: "Cotización guardada", body: `${value.quantity} und · margen ${value.margin} %` });
    },
  });
  return (
    <SplitPane id="playground-form" side={<Panel title="Ayuda"><Help>El margen mínimo es 8 %. Con «Boreal» en el cliente la API responde que el registro cambió.</Help><Help>Ctrl/⌘ ⏎ guarda desde cualquier campo; Esc cancela.</Help></Panel>}>
      <Panel title="COT-1040 · Alimentos La Cosecha">
        <Form form={form} onCancel={() => form.reset()} className="grid gap-3 md:grid-cols-2">
          <form.AppField name="customer" validators={{ onChange: ({ value }) => (value.trim() ? undefined : "Obligatorio") }} children={(field) => <field.TextField label="Cliente" required wide />} />
          <form.AppField name="quantity" validators={{ onChange: ({ value }) => (Number(value) > 0 ? undefined : "Tiene que ser mayor que 0") }} children={(field) => <field.NumberField label="Cantidad" unit="und" required />} />
          <form.AppField name="term" children={(field) => <field.SelectField label="Plazo de pago" options={[{ value: "0", label: "Contado" }, { value: "30", label: "30 días" }, { value: "60", label: "60 días" }]} />} />
          <form.AppField name="margin" validators={{ onChange: ({ value }) => (Number(value) >= 0 ? undefined : "No puede ser negativo") }} children={(field) => <field.NumberField label="Margen" unit="%" required help="Mínimo 8 %" />} />
          <form.AppField name="currency" children={(field) => <field.SelectField label="Moneda" options={[{ value: "COP", label: "COP" }, { value: "USD", label: "USD" }]} />} />
          <form.AppField name="tags" children={(field) => <field.ComboField label="Etiquetas" options={[{ value: "urgente" }, { value: "exportación", hint: "zona franca" }, { value: "muestra" }]} wide />} />
          <form.AppField name="notes" children={(field) => <field.TextareaField label="Observaciones" help="Las ve el cliente en el documento." wide />} />
          <form.AppField name="urgent" children={(field) => <field.CheckboxField label="Prioridad alta" />} />
          <div className="md:col-span-2">
            <form.AppForm>
              <form.FormError />
              <form.FormActions>
                <form.CancelButton onClick={() => form.reset()} />
                <form.SubmitButton />
              </form.FormActions>
            </form.AppForm>
          </div>
        </Form>
      </Panel>
    </SplitPane>
  );
}

type Lead = { id: string; name: string; stage: string; days: number };
const STAGES = [
  { id: "new", label: "Nuevos", hint: "Sin primer contacto" },
  { id: "talking", label: "En conversación", tone: "info" as const },
  { id: "scheduled", label: "Con cita", tone: "ok" as const },
  { id: "closed", label: "Cerrados", tone: "quiet" as const },
];

/** A board that moves cards, a conversation, an instant in another zone and a Markdown document. */
function FlowsPage() {
  const toast = useToast();
  const [leads, setLeads] = useState<Lead[]>(customers.slice(0, 9).map((name, index) => ({ id: String(index), name, stage: STAGES[index % 3]!.id, days: index + 1 })));
  const [when, setWhen] = useState<string | null>("2026-11-20T13:30:00.000Z");
  const [script, setScript] = useState("Cuando ⟦var:first_name⟧ confirme su pedido, usa ⟦action:register_order⟧ y envía ⟦file:guide⟧. ⟦file:old_flyer⟧ ya no existe.");
  return (
    <div className="flex h-full flex-col gap-3">
      <PageHeader title={t("pg.flows")} subtitle="StageBoard · ConversationView · Timeline · DateTimeInput · MarkdownView · TokenEditor" />
      <div className="flex h-80 min-h-0">
        <StageBoard
          label="Embudo"
          columns={STAGES.map((stage) => ({ ...stage, count: leads.filter((lead) => lead.stage === stage.id).length }))}
          cards={leads}
          getId={(lead) => lead.id}
          getColumn={(lead) => lead.stage}
          cardLabel={(lead) => lead.name}
          canDrop={(lead, column) => !(lead.stage === "new" && column === "closed")}
          onMove={(lead, column) => {
            setLeads((all) => all.map((item) => (item.id === lead.id ? { ...item, stage: column } : item)));
            toast({ tone: "ok", title: `${lead.name} → ${STAGES.find((stage) => stage.id === column)?.label}` });
          }}
          renderCard={(lead) => (
            <div className="flex flex-col gap-1">
              <span className="font-medium">{lead.name}</span>
              <span className="text-xs text-[var(--muted)]">{lead.days} días en la etapa</span>
            </div>
          )}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <ConversationView
          label="Conversación"
          className="h-80"
          onLoadOlder={() => undefined}
          items={[
            { id: "1", side: "out", text: "Hola Laura. ¿Con qué frecuencia notas un bajón de energía después de comer?", at: "2026-11-12T12:20:00Z", status: { label: "Leído", tone: "ok" } },
            { id: "2", side: "in", text: "Casi siempre.\nSobre todo después del almuerzo.", at: "2026-11-12T12:31:00Z" },
            { id: "3", side: "note", text: "La ventana de 24 horas vence mañana a las 07:31", at: "2026-11-12T12:31:05Z" },
            { id: "4", side: "out", text: "Gracias por contarlo.", at: "2026-11-13T13:02:00Z", status: { label: "Enviado" }, media: { kind: "document", name: "Guía.pdf" } },
          ]}
        />
        <Panel title="Actividad">
          <Timeline
            label="Actividad del cliente"
            footer={
              <button type="button" className={buttonClass}>
                Ver más
              </button>
            }
            items={[
              { id: "1", at: "2026-11-13T15:10:00Z", kind: "Llamada", icon: "messages", tone: "accent", title: "Confirmó el pedido de diciembre", actor: "Ana Admin", body: "Pide adelantar la entrega una semana; hay que revisarlo con planta.", meta: <Badge tone="warn">Seguimiento el 20 nov</Badge>, link: <RecordLink to="/quotations" code="COT-1198" />, actions: <Menu label="Acciones de la llamada" icon="more" align="right" items={[{ id: "edit", label: t("ui.edit"), icon: "edit", run: () => undefined }]} /> },
              { id: "2", at: "2026-11-13T13:02:00Z", kind: "Cotización", icon: "quotes", title: <RecordLink to="/quotations" code="COT-1198" />, meta: <Badge tone="ok">Aprobada</Badge>, actor: "Luis Comercial" },
              { id: "3", at: "2026-11-12T21:40:00Z", kind: "Solicitud", icon: "tasks", title: "Muestra de caja troquelada", actor: "Sistema" },
              { id: "4", at: "2026-11-10", kind: "Factura", icon: "draft", tone: "ok", title: "Primera factura" },
            ]}
          />
        </Panel>
        <Panel title="Fecha y hora · Markdown">
          <Field label="Cita (hora de Ciudad de México)">
            <DateTimeInput value={when} onChange={setWhen} timeZone="America/Mexico_City" />
          </Field>
          <p className="num text-xs text-[var(--muted)]">{when ?? "—"}</p>
          <MarkdownView source={"## Guía\n\nTexto con **negrita**, *cursiva*, `código` y un [enlace](https://example.com).\n\n- Uno\n- Dos\n\n| Etapa | Días |\n|---|---|\n| M1 | 3 |"} />
        </Panel>
        <Panel title="Instrucciones con etiquetas">
          <TokenEditor
            label="Instrucciones"
            value={script}
            onChange={setScript}
            rows={4}
            placeholder="Escribe y usa «Insertar»…"
            groups={[
              { id: "vars", label: "Variables", options: [{ token: "⟦var:first_name⟧", label: "Nombre del cliente", help: "Su nombre de pila." }, { token: "⟦var:order_date⟧", label: "Fecha del pedido", help: "En su zona horaria." }] },
              { id: "actions", label: "Acciones", options: [{ token: "⟦action:register_order⟧", label: "Registrar el pedido", help: "Guarda el pedido confirmado." }, { token: "⟦action:refund⟧", label: "Reembolsar", help: "No permitido para este asistente.", disabled: true }] },
              { id: "files", label: "Biblioteca", options: [{ token: "⟦file:guide⟧", label: "Guía de uso.pdf", help: "Documento" }] },
            ]}
          />
          <p className="num wrap-anywhere text-xs text-[var(--muted)]">{script}</p>
        </Panel>
      </div>
    </div>
  );
}

// A hierarchy with nothing of a business in it: zones, their places and what each place has.
const TREE: TreeNode[] = [
  {
    id: "north",
    label: "Zona norte",
    icon: "folder",
    trailing: <span className="num text-xs text-[var(--muted)]">3</span>,
    children: [
      {
        id: "north-plant",
        label: "Planta",
        icon: "building",
        trailing: <Light tone="warn">1 con aviso</Light>,
        children: [
          { id: "north-plant-1", label: "Equipo 1", icon: "box", trailing: <Light tone="ok">En línea</Light> },
          { id: "north-plant-2", label: "Equipo 2", icon: "box", trailing: <Light tone="warn">Lento</Light> },
        ],
      },
      { id: "north-depot", label: "Bodega", icon: "building", children: [{ id: "north-depot-1", label: "Equipo 3", icon: "box", trailing: <Light tone="ok">En línea</Light> }] },
    ],
  },
  {
    id: "south",
    label: "Zona sur",
    icon: "folder",
    trailing: <span className="num text-xs text-[var(--muted)]">2</span>,
    children: [
      {
        id: "south-office",
        label: "Oficina",
        icon: "building",
        trailing: <Light tone="bad">1 sin señal</Light>,
        children: [
          { id: "south-office-1", label: "Equipo 4", icon: "box", trailing: <Light tone="bad">Sin señal</Light> },
          { id: "south-office-2", label: "Equipo 5 con un nombre largo que no cabe en una fila angosta", icon: "box", trailing: <Light tone="quiet">Apagado</Light> },
        ],
      },
    ],
  },
  { id: "unassigned", label: "Sin zona", icon: "folder" },
];

const TRENDS: { label: string; values: (number | null)[]; tone: "quiet" | "neutral" | "info" | "ok" | "warn" | "bad"; text: string; area?: boolean; last?: boolean }[] = [
  { label: "En alza", values: [12, 14, 13, 17, 19, 18, 23, 26, 25, 31], tone: "ok", text: "31", area: true, last: true },
  { label: "A la baja", values: [40, 38, 39, 33, 30, 31, 24, 20, 17, 12], tone: "bad", text: "12", last: true },
  { label: "Con huecos", values: [8, 9, 7, null, null, 11, 12, null, 6, null, 9, 10], tone: "warn", text: "10", area: true },
  { label: "Constante", values: [5, 5, 5, 5, 5, 5], tone: "neutral", text: "5", last: true },
  { label: "Un solo valor", values: [42], tone: "info", text: "42", last: true },
  { label: "Sin datos", values: [], tone: "quiet", text: "—" },
];

function PanelsPage() {
  const [section, setSection] = useState<"summary" | "history" | "files" | "notes">("summary");
  const [node, setNode] = useState<string | null>("north-plant-2");
  const [step, setStep] = useState(1);
  const [percent, setPercent] = useState("10");
  const [picked, setPicked] = useState<string[]>(["Cartones del Norte"]);
  const [text, setText] = useState("");
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Panel title="Progreso y pasos">
        <Stepper steps={["Alcance", "Palancas", "Resultados"]} current={step} reached={2} onSelect={setStep} />
        <ProgressBar percent={45} label="Precios" />
        <ProgressBar percent={null} label="En cola" tone="muted" />
        <Skeleton />
      </Panel>
      <Panel title="Controles">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Texto" help="Un campo del kit">
            <input value={text} onChange={(event) => setText(event.target.value)} className={inputClass} />
          </Field>
          <PercentInput label="Ajuste" value={percent} onChange={setPercent} />
          <div className="md:col-span-2">
            <ComboBox label="Clientes" options={customers.map((value) => ({ value }))} selected={picked} onChange={setPicked} />
          </div>
        </div>
        <Toolbar
          right={
            <>
              <button type="button" className={buttonClass}>
                Secundario
              </button>
              <button type="button" className={dangerClass}>
                Borrar
              </button>
              <button type="button" className={primaryClass}>
                Principal
              </button>
            </>
          }
        >
          <Badge tone="ok">Aprobada</Badge>
          <Badge tone="warn">En aprobación</Badge>
          <Badge tone="bad">Rechazada</Badge>
          <Badge tone="info">Nueva</Badge>
          <Badge tone="neutral">Enviada</Badge>
          <Badge tone="quiet">Borrador</Badge>
        </Toolbar>
      </Panel>
      <Panel title="Datos de un registro">
        <Facts
          columns={2}
          items={[
            { label: "Cliente", value: "Alimentos La Cosecha" },
            { label: "Fecha", value: "2026-11-07" },
            { label: "Cantidad", value: "12.000", num: true },
            { label: "Precio", value: "$ 1.240,50", num: true },
            { label: "Notas", value: null },
            { label: "Huella", value: "9f2c4e1ab07d3355c18e0f2a9b6d7c41e5a8f03b2d9c6e7f1a4b5c8d9e0f1a2b", mono: true, wide: true },
          ]}
        />
      </Panel>
      <Panel title="Pestañas">
        <Tabs
          label="Secciones del registro"
          value={section}
          onChange={setSection}
          items={[
            { id: "summary", label: "Resumen" },
            { id: "history", label: "Historial", badge: 12 },
            { id: "files", label: "Archivos", disabled: true },
            { id: "notes", label: "Notas", badge: <Badge tone="warn">2 nuevas</Badge> },
          ]}
        >
          {(id) => (
            <p className="prose-narrow text-[var(--muted)]">
              Contenido de «{id}». Las flechas ← → recorren la barra y eligen; Inicio y Fin van a los extremos; «Archivos» está deshabilitada y se salta.
            </p>
          )}
        </Tabs>
      </Panel>
      <Panel title="Árbol">
        <TreeView label="Equipos por zona" items={TREE} defaultExpanded={["north", "north-plant"]} selected={node} onSelect={setNode} />
        <Help>Elegido: {node ?? "ninguno"}. ↑ ↓ recorren, → abre o entra, ← cierra o sube, ⏎ elige.</Help>
      </Panel>
      <Panel title="Tendencias">
        <Table head={["Serie", "Tendencia", "Último"]}>
          {TRENDS.map((trend) => (
            <tr key={trend.label}>
              <td className={cellClass}>{trend.label}</td>
              <td className={cellClass}>
                <Sparkline values={trend.values} tone={trend.tone} area={trend.area} last={trend.last} ariaLabel={`${trend.label}: ${trend.values.length} lecturas`} />
              </td>
              <td className={`${cellClass} num text-right`}>{trend.text}</td>
            </tr>
          ))}
        </Table>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex flex-col"><span className="label">Lecturas por hora</span><span className="num text-xl font-semibold">1.284</span></span>
          <Sparkline values={[3, 4, 6, 5, 8, 9, 8, 11, 13, 12, 15, 18]} width={160} height={40} tone="info" area last ariaLabel="Lecturas por hora del último día, en alza" />
          <Sparkline values={[20, 60, 40]} min={0} max={100} tone="neutral" ariaLabel="Tres lecturas sobre una escala de 0 a 100" />
        </div>
      </Panel>
      <Panel title="Series en el tiempo">
        <TimeSeries
          title="Toneladas por día"
          series={["Recibido", "Despachado"]}
          pointLabel="Día"
          points={[
            { label: "1 dic", values: [42.5, 12], texts: ["42,5 t", "12,0 t"] },
            { label: "2 dic", values: [38, 18.2], texts: ["38,0 t", "18,2 t"] },
            { label: "3 dic", values: [null, 9], texts: ["—", "9,0 t"] },
            { label: "4 dic", values: [51.3, 22], texts: ["51,3 t", "22,0 t"] },
            { label: "5 dic", values: [47, 15.5], texts: ["47,0 t", "15,5 t"] },
          ]}
        />
        <TimeSeries
          title="Operaciones por día"
          series={["Operaciones"]}
          pointLabel="Día"
          kind="bars"
          points={[14, 18, 9, 0, 21, 17, 12].map((count, index) => ({ label: `${index + 1} dic`, values: [count], texts: [String(count)] }))}
        />
        <TimeSeries title="Sin datos" series={["Operaciones"]} pointLabel="Día" points={[]} empty="Sin operaciones en el período" height={120} />
      </Panel>
      <Panel title="Vacío">
        <EmptyState title="Aún no hay simulaciones" body="Crea una línea base para empezar." action={<button type="button" className={primaryClass}>Nueva línea base</button>} />
      </Panel>
      <Panel title="Tabla">
        <Table head={["Concepto", "Valor"]}>
          {[
            ["Cartón", "1.240"],
            ["Impresión", "180"],
            ["Troquel", "95"],
          ].map(([concept, value]) => (
            <tr key={concept}>
              <td className={cellClass}>{concept}</td>
              <td className={`${cellClass} num text-right`}>{value}</td>
            </tr>
          ))}
        </Table>
      </Panel>
    </div>
  );
}

type EntryLine = { id: string; item: string; tare: string; gross: string; seal: string };
const ENTRY_ITEMS = [
  { value: "a", label: "Material A" },
  { value: "b", label: "Material B" },
  { value: "c", label: "Rechazo" },
];

/** A workstation run from the keyboard: live reading, keyed actions, lines typed in cells, the issued document. */
function StationPage() {
  const toast = useToast();
  const [reading, setReading] = useState(12340);
  const [state, setState] = useState<ReadoutState>("stable");
  const [lcd, setLcd] = useState(true);
  const [failures, setFailures] = useState(0);
  const [lines, setLines] = useState<EntryLine[]>([
    { id: "1", item: "a", tare: "20", gross: "500", seal: "S-101" },
    { id: "2", item: "c", tare: "0", gross: "100", seal: "" },
  ]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const columns: EntryColumn<EntryLine>[] = [
    { id: "item", header: "Material", value: (line) => line.item, options: ENTRY_ITEMS, editable: true, draft: true, placeholder: "Elegir…" },
    { id: "gross", header: "Bruto", value: (line) => formatNumber(Number(line.gross)), input: "decimal", width: "7rem", draftPlaceholder: "de la báscula" },
    { id: "tare", header: "Tara", value: (line) => line.tare, input: "decimal", editable: true, draft: true, width: "7rem" },
    { id: "net", header: "Neto", value: (line) => formatNumber(Number(line.gross) - Number(line.tare)), input: "decimal", width: "7rem" },
    { id: "seal", header: "Sello", value: (line) => line.seal, editable: true, draft: true, width: "9rem" },
  ];
  const addLine = () => {
    const item = draft.item;
    if (!item) {
      toast({ tone: "bad", title: "Elige un material" });
      return;
    }
    setLines((all) => [...all, { id: String(Date.now()), item, tare: draft.tare || "0", gross: String(reading), seal: draft.seal ?? "" }]);
    setDraft({});
  };
  const moving = () => {
    setState("moving");
    setReading((value) => value + 250);
    setTimeout(() => setState("stable"), 1400);
  };
  return (
    <div className="flex h-full flex-col gap-3">
      <PageHeader title={t("pg.station")} subtitle="LiveReadout · ShortcutBar · LineEntryGrid · DocumentPreview · ConnectionStatus · DeviceStatus" />
      <div className="grid gap-3 lg:grid-cols-2">
        <LiveReadout display={lcd ? "lcd" : "plain"} decimal="," label="Báscula 1" value={formatNumber(reading)} unit="kg" state={state} size="xl" signal hint="La controlas tú">
          <button type="button" className={buttonClass} aria-pressed={lcd} onClick={() => setLcd((on) => !on)}>
            Panel LCD
          </button>
          <button type="button" className={buttonClass} onClick={moving}>
            Mover
          </button>
          <button type="button" className={buttonClass} onClick={() => setState(state === "no-signal" ? "stable" : "no-signal")}>
            Señal
          </button>
        </LiveReadout>
        <Panel title="Estados">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <ConnectionStatus state={linkStateOf(failures)} pending={failures * 4} />
              <button type="button" className={buttonClass} onClick={() => setFailures((value) => (value + 1) % 5)}>
                Fallar una vez más
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <DeviceStatus name="Impresora de tiquetes" state="ready" icon="print" />
              <DeviceStatus name="Etiquetas" state="attention" stateLabel="Sin papel" icon="print" detail="Último error hace 2 min: sin papel" />
              <DeviceStatus name="Lector" state="down" detail="No responde desde las 10:42" />
              <DeviceStatus name="Cámara" state="off" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(["queued", "printing", "printed", "failed", "none"] as const).map((print) => (
                <PrintBadge key={print} state={print} />
              ))}
            </div>
          </div>
        </Panel>
      </div>
      <LineEntryGrid
        label="Líneas"
        rows={lines}
        columns={columns}
        rowKey={(line) => line.id}
        onCommit={(line, column, value) => setLines((all) => all.map((item) => (item.id === line.id ? { ...item, [column]: value } : item)))}
        onRemove={(line) => setLines((all) => all.filter((item) => item.id !== line.id))}
        draft={{ values: draft, onChange: (column, value) => setDraft((all) => ({ ...all, [column]: value })), onSubmit: addLine, status: "⏎ pasa al siguiente campo; en el último, agrega la línea con el peso de la báscula." }}
      />
      <DocumentPreview
        title="Documento de ejemplo"
        src="/frame-sample.html"
        print={state === "moving" ? "printing" : "queued"}
        printDetail="Impresora de tiquetes"
        paper={lcd}
        className="h-80"
        actions={
          <button type="button" className={buttonClass}>
            Reimprimir
          </button>
        }
      />
      <ShortcutBar
        label="Acciones del puesto"
        actions={[
          { keys: "f2", label: "Nuevo", run: () => toast({ tone: "info", title: "Nuevo" }) },
          { keys: "f4", label: "Capturar", tone: "info", run: () => toast({ tone: "ok", title: `Capturado ${formatNumber(reading)} kg` }), disabled: state !== "stable", reason: "El peso no está estable" },
          { keys: "f8", label: "Imprimir", run: () => toast({ tone: "info", title: "Imprimir" }) },
          { keys: "f9", label: "Anular", tone: "bad", run: () => toast({ tone: "info", title: "Anular" }) },
        ]}
      />
    </div>
  );
}

/**
 * Cases that broke in an app, kept where they can be seen: the screen renders again every second (as a screen with
 * live data does) and every `rowActions` is written inline; a bulk action removes the rows it ran on; the panel and
 * the dialog open on a phone; a one-column `Facts` has a wide item; the clock shows 12 hours where the system does.
 */
function CasesPage() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const [rows, setRows] = useState(ROWS.slice(0, 12));
  const [sorting, setSorting] = useState<SortingState>([]);
  const [dialog, setDialog] = useState(false);
  const [panel, setPanel] = useState(false);
  const [name, setName] = useState("Caja RSC 400×300×250");
  const [opens, setOpens] = useState("14:30");
  const [when, setWhen] = useState<string | null>("2026-11-20T19:30:00Z");
  const remove = (row: Quotation) => setRows((all) => all.filter((item) => item.code !== row.code));
  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("pg.cases")}
        subtitle={`Esta pantalla se vuelve a pintar cada segundo (${tick})`}
        actions={
          <ActionBar>
            <button type="button" onClick={() => setDialog(true)} className={buttonClass}>
              Abrir diálogo
            </button>
            <button type="button" onClick={() => setPanel(true)} className={buttonClass}>
              Abrir panel
            </button>
          </ActionBar>
        }
      />
      <div className="flex min-h-0 gap-[var(--gap)]">
        <ServerGrid
          grid="pg-cases-server"
          rows={rows}
          total={rows.length}
          columns={COLUMNS.slice(0, 3).concat(COLUMNS[7]!)}
          getRowId={(row) => row.code}
          empty="No queda ninguna cotización"
          sorting={sorting}
          onSortingChange={setSorting}
          sortable={() => false}
          page={1}
          pageSize={25}
          onPage={() => undefined}
          selectable
          rowLabel={(row) => row.code}
          actions={[
            {
              label: "Eliminar",
              danger: true,
              applies: (row) => row.status !== "Aprobada",
              confirm: (count) => `Se eliminan ${count} cotizaciones. Las aprobadas se dejan como están.`,
              run: async (row) => {
                await new Promise((resolve) => setTimeout(resolve, 150));
                if (row.status === "Rechazada") throw new Error("Tiene un pedido y no se puede eliminar.");
                remove(row);
              },
            },
          ]}
          rowActions={(row) => rowActionItems({ onEdit: () => toast({ tone: "info", title: `Editar ${row.code}` }), onDelete: () => remove(row) })}
        />
        <Drawer
          id="pg-cases"
          open={panel}
          title="Cotización"
          onClose={() => setPanel(false)}
          footer={
            <DrawerActions>
              <button type="button" onClick={() => setPanel(false)} className={buttonClass}>
                {t("ui.cancel")}
              </button>
              <button type="button" onClick={() => setPanel(false)} className={primaryClass}>
                Guardar cambios
              </button>
            </DrawerActions>
          }
        >
          <Field label="Producto">
            <input value={name} onChange={(event) => setName(event.target.value)} className={`${inputClass} w-full`} />
          </Field>
        </Drawer>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <DataGrid grid="pg-cases-memory" rows={rows.slice(0, 5)} columns={COLUMNS.slice(0, 2)} getRowId={(row) => row.code} empty="No queda ninguna cotización" rowActions={(row) => rowActionItems({ onEdit: () => toast({ tone: "info", title: `Editar ${row.code}` }), onDelete: () => remove(row) })} />
        <div className="flex flex-col gap-3">
          <Panel title="Datos en una columna, con uno ancho">
            <Facts
              items={[
                { label: "Cliente", value: "Alimentos La Cosecha" },
                { label: "Cantidad", value: "12.000", num: true },
                { label: "Huella", value: "9f2c4e1ab07d3355c18e0f2a9b6d7c41", mono: true, wide: true },
              ]}
            />
          </Panel>
          <Panel title="Hora">
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Abre">
                <TimeInput value={opens} onChange={setOpens} />
              </Field>
              <Field label="Cita">
                <DateTimeInput value={when} onChange={setWhen} className="w-72" />
              </Field>
            </div>
          </Panel>
        </div>
      </div>
      <Dialog
        open={dialog}
        title="Cambiar el nombre"
        onClose={() => setDialog(false)}
        footer={
          <>
            <button type="button" onClick={() => setDialog(false)} className={buttonClass}>
              {t("ui.cancel")}
            </button>
            <button type="button" onClick={() => setDialog(false)} className={primaryClass}>
              Guardar cambios
            </button>
          </>
        }
      >
        <Field label="Nombre">
          <input value={name} onChange={(event) => setName(event.target.value)} className={`${inputClass} w-full`} />
        </Field>
      </Dialog>
    </div>
  );
}

const root = createRootRoute({
  component: () => (
    <SmartHelpProvider catalog={playgroundHelp} context={{ moduleId: "playground" }}>
    <AppShell
      name={t("app.name")}
      sections={sections}
      sidePanel={<SmartHelpDrawer />}
      commands={[{ id: "new-quotation", label: "Nueva cotización", keys: "n", icon: "quotes", run: () => undefined }]}
      right={
        <>
          <SmartHelpTrigger />
          <span className="hidden text-[var(--muted)] md:inline">
            Empresa: <span className="text-[var(--ink)]">Cartonera Demo</span>
          </span>
          <a href="#" className="hidden hover:underline md:inline">
            Ana Admin
          </a>
          <button type="button" className="h-[var(--control-h)] px-2 text-[var(--muted)]">
            {t("nav.logout")}
          </button>
        </>
      }
      footer={<StatusBar health={health} code="CARTONERA-DEMO" />}
    >
      <Outlet />
    </AppShell>
    </SmartHelpProvider>
  ),
});
const routes = [
  createRoute({ getParentRoute: () => root, path: "/", component: HomePage }),
  createRoute({ getParentRoute: () => root, path: "/quotations", component: () => <GridPage title={t("pg.quotations")} /> }),
  createRoute({ getParentRoute: () => root, path: "/requests", component: () => <GridPage title={t("pg.requests")} /> }),
  createRoute({ getParentRoute: () => root, path: "/messages", component: () => <GridPage title={t("pg.messages")} /> }),
  createRoute({ getParentRoute: () => root, path: "/products", component: () => <GridPage title={t("pg.products")} /> }),
  createRoute({ getParentRoute: () => root, path: "/catalog", component: () => <GridPage title={t("pg.catalog")} /> }),
  createRoute({ getParentRoute: () => root, path: "/models", component: () => <GridPage title={t("pg.models")} /> }),
  createRoute({ getParentRoute: () => root, path: "/members", component: () => <GridPage title={t("pg.members")} /> }),
  createRoute({ getParentRoute: () => root, path: "/form", component: FormPage }),
  createRoute({ getParentRoute: () => root, path: "/panels", component: PanelsPage }),
  createRoute({ getParentRoute: () => root, path: "/patterns", component: PatternsPage }),
  createRoute({ getParentRoute: () => root, path: "/flows", component: FlowsPage }),
  createRoute({ getParentRoute: () => root, path: "/station", component: StationPage }),
  createRoute({ getParentRoute: () => root, path: "/cases", component: CasesPage }),
  createRoute({
    getParentRoute: () => root,
    path: "/frame",
    component: () => (
      <div className="flex h-full flex-col gap-3">
        <PageHeader title={t("pg.frame")} subtitle="Una página del mismo origen que sigue el skin y el modo" />
        <ThemedFrame title="Página de ejemplo" src="/frame-sample.html" className="min-h-0 w-full flex-1 rounded-[var(--radius-md)] border border-[var(--line)]" map={{ "--bg": "--paper", "--surface": "--surface", "--fg": "--ink", "--muted": "--muted", "--line": "--line", "--accent": "--accent", "--accent-soft": "--accent-soft", "--display": "--font-display", "--body": "--font-ui", "--mono": "--font-num" }} />
      </div>
    ),
  }),
];
const router = createRouter({ routeTree: root.addChildren(routes) });

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
