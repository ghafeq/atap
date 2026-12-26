import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { IconButton } from "../../button/icon-button.tsx";
import { Card } from "../../card/card.tsx";
import { StatusTag, type TagStatus } from "../../status-tag/status-tag.tsx";
import { Table, type TableColumn, type TableVariant } from "../../table/table.tsx";
import { Choice, PageSettings, Section, Switch, Words } from "../shared/controls.tsx";
import { VerticalTable } from "../../table/vertical-table.tsx";
import "./table-example.css";

interface Invoice { number: string; date: string; status: keyof typeof STATUS; method: string; amount: number }

const STATUS = { Paid: "success", Pending: "neutral", Unpaid: "warning", Failed: "danger" } as const satisfies Record<string, TagStatus>;
const INVOICES: Invoice[] = [
  { number: "A-2473", date: "2026-12-02", status: "Paid", method: "Credit card", amount: 250 },
  { number: "A-2474", date: "2026-12-04", status: "Pending", method: "PayPal", amount: 150 },
  { number: "A-2475", date: "2026-12-09", status: "Unpaid", method: "Bank transfer", amount: 1350 },
  { number: "A-2476", date: "2026-12-11", status: "Paid", method: "Credit card", amount: 450 },
  { number: "A-2477", date: "2026-12-15", status: "Failed", method: "PayPal", amount: 550.5 },
  { number: "A-2478", date: "2026-12-18", status: "Pending", method: "Bank transfer", amount: 200 },
  { number: "A-2479", date: "2026-12-22", status: "Unpaid", method: "Credit card", amount: 300 },
];
const euro = (value: number) => new Intl.NumberFormat("en", { style: "currency", currency: "EUR" }).format(value);
const day = (value: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));
const sum = euro(INVOICES.reduce((all, { amount }) => all + amount, 0));

const number: TableColumn<Invoice> = { id: "number", header: "Invoice", kind: "code", cell: (invoice) => invoice.number, footer: "Total" };
const date: TableColumn<Invoice> = { id: "date", header: "Date", kind: "date", cell: (invoice) => day(invoice.date) };
const status: TableColumn<Invoice> = { id: "status", header: "Status", kind: "status", cell: (invoice) => <StatusTag status={STATUS[invoice.status]}>{invoice.status}</StatusTag> };
const method: TableColumn<Invoice> = { id: "method", header: "Method", cell: (invoice) => invoice.method };
const amount: TableColumn<Invoice> = { id: "amount", header: "Amount", kind: "number", cell: (invoice) => euro(invoice.amount), footer: sum };
const actions: TableColumn<Invoice> = {
  id: "actions", header: "Actions", headerHidden: true, kind: "action",
  cell: (invoice) => <IconButton size="small" variant="ghost" icon="more" aria-label={`More for invoice ${invoice.number}`} />,
};
const key = (invoice: Invoice) => invoice.number;
const without = ({ footer: _, ...column }: TableColumn<Invoice>): TableColumn<Invoice> => column;

const VARIANTS = ["default", "boxed", "lines", "striped", "plain"] as const satisfies readonly TableVariant[];
const NOTES: Record<TableVariant, string> = {
  default: "Lines between the rows. For most pages.",
  boxed: "With an edge and round corners. If the table stands between other things.",
  lines: "Lines between the columns too. For many columns of numbers.",
  striped: "Every second row is grey. For wide tables, where the eye has a long way to go.",
  plain: "No lines, and a grey heading. For a few short rows.",
};

function Playground() {
  const [s, setS] = useState({ variant: "default" as TableVariant, caption: "Invoices in December", hidden: false, total: true, actions: true, empty: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  const all: [TableColumn<Invoice>, ...TableColumn<Invoice>[]] = [number, date, status, method, amount, ...(s.actions ? [actions] : [])];
  const [first, ...rest] = all;
  const columns: typeof all = s.total ? all : [without(first), ...rest.map(without)];
  const props = [s.variant !== "default" && `variant="${s.variant}"`, `caption=${JSON.stringify(s.caption)}`, s.hidden && "captionHidden", "columns={columns}", "rows={invoices}", "rowKey={(invoice) => invoice.number}", s.empty && 'empty="No invoices yet. Your first one comes in January."'].filter(Boolean);
  return (
    <div className="playground">
      <div className="stage-side">
        <div className="stage table-stage" id="stage">
          <Table variant={s.variant} caption={s.caption} captionHidden={s.hidden} columns={columns} rows={s.empty ? [] : INVOICES} rowKey={key} empty="No invoices yet. Your first one comes in January." />
        </div>
        <pre className="code font-code"><code>{`<Table\n  ${props.join("\n  ")}\n/>`}</code></pre>
      </div>
      <form className="controls" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Variant" value={s.variant} options={VARIANTS} onChange={(variant) => set({ variant })} />
        <Words label="Caption" value={s.caption} onChange={(caption) => set({ caption })} />
        <div className="switches">
          <Switch label="Caption hidden" on={s.hidden} onChange={(hidden) => set({ hidden })} />
          <Switch label="Total" on={s.total} onChange={(total) => set({ total })} />
          <Switch label="Actions" on={s.actions} onChange={(on) => set({ actions: on })} />
          <Switch label="No invoices" on={s.empty} onChange={(empty) => set({ empty })} />
        </div>
      </form>
    </div>
  );
}

function Sample() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack>
          <h1 className="font-heading-xlarge">Table</h1>
          <PageSettings />
        </Stack>
        <Section title="Vertical table" note="Everything about one invoice. Names on the left, values on the right.">
          <div className="table-half" id="vertical">
            <VerticalTable
              caption="Invoice A-2475"
              details={[
                { id: "number", label: "Invoice number", kind: "code", value: "A-2475" },
                { id: "status", label: "Status", kind: "status", value: <StatusTag status="warning">Unpaid</StatusTag> },
                { id: "date", label: "Invoice date", kind: "date", value: day("2026-12-09") },
                { id: "due", label: "Due date", kind: "date", value: day("2027-01-08") },
                { id: "for", label: "Billed to", value: "Lakeview Studio, 12 Harbour Street" },
                { id: "method", label: "Method", value: "Bank transfer" },
                { id: "amount", label: "Amount", kind: "number", value: euro(1350) },
              ]}
            />
          </div>
        </Section>
        <Section title="Table" note="Compares many invoices.">
          <Playground />
        </Section>
        {VARIANTS.map((variant, index) => (
          <Section key={variant} title={`${"ABCDE"[index]}. ${variant[0]?.toUpperCase()}${variant.slice(1)}`} note={NOTES[variant]}>
            <div id={variant}><Table variant={variant} caption="Invoices in December" captionHidden columns={[number, date, status, method, amount]} rows={INVOICES} rowKey={key} /></div>
          </Section>
        ))}
        <Section title="F. Little room" note="The columns move sideways. The invoice number stays, so people know which row they read.">
          <div className="table-narrow" id="narrow"><Table variant="boxed" caption="Invoices in December" columns={[number, date, status, method, amount, actions]} rows={INVOICES} rowKey={key} /></div>
        </Section>
        <Section title="G. In a card" note="It takes the colour of the card.">
          <div className="table-half" id="card"><Card as="section" title="Open invoices" description="Please pay them in January."><Table caption="Open invoices" captionHidden columns={[without(number), date, without(amount)]} rows={INVOICES.filter((invoice) => invoice.status === "Unpaid")} rowKey={key} /></Card></div>
        </Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
