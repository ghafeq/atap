import { type ComponentProps, useState } from "react";
import { createRoot } from "react-dom/client";
import { Container } from "../../../layout/components/container.tsx";
import { Stack } from "../../../layout/components/stack.tsx";
import { pageOf, Pagination, type PaginationVariant } from "../../pagination/pagination.tsx";
import { StatusTag, type TagStatus } from "../../status-tag/status-tag.tsx";
import { Table, type TableColumn } from "../../table/table.tsx";
import { Choice, PageSettings, Section, Switch } from "../shared/controls.tsx";
import "./pagination-example.css";

const STATUS = { Paid: "success", Pending: "neutral", Unpaid: "warning", Failed: "danger" } as const satisfies Record<string, TagStatus>;
const WORDS = ["Paid", "Paid", "Pending", "Paid", "Unpaid", "Paid", "Failed"] as const;
const METHODS = ["Credit card", "PayPal", "Bank transfer"] as const;
interface Invoice { number: string; date: Date; status: keyof typeof STATUS; method: string; amount: number }
const INVOICES: Invoice[] = Array.from({ length: 1000 }, (_, index) => ({
  number: `A-${3473 - index}`,
  date: new Date(Date.UTC(2026, 11, 22 - index)),
  status: WORDS[index % 7] ?? "Paid",
  method: METHODS[index % 3] ?? "PayPal",
  amount: 120 + ((index * 137) % 900),
}));
const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });
const day = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const COLUMNS: [TableColumn<Invoice>, ...TableColumn<Invoice>[]] = [
  { id: "number", header: "Invoice", kind: "code", cell: (invoice) => invoice.number },
  { id: "date", header: "Date", kind: "date", cell: (invoice) => day.format(invoice.date) },
  { id: "status", header: "Status", kind: "status", cell: (invoice) => <StatusTag status={STATUS[invoice.status]}>{invoice.status}</StatusTag> },
  { id: "method", header: "Method", cell: (invoice) => invoice.method },
  { id: "amount", header: "Amount", kind: "number", cell: (invoice) => euro.format(invoice.amount) },
];

function Invoices({ total, variant, sizes, range }: { total: number; variant: PaginationVariant; sizes: boolean; range: boolean }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const rows = INVOICES.slice(0, total);
  const sum = euro.format(rows.reduce((all, { amount }) => all + amount, 0));
  const [number, ...others] = COLUMNS;
  const columns: typeof COLUMNS = [{ ...number, footer: "Total of all pages" }, ...others.map((column) => (column.id === "amount" ? { ...column, footer: sum } : column))];
  const props = { label: "Pages of invoices", variant, total, page, pageSize, onPageChange: setPage, rangeShown: range };
  const choose = { pageSizes: [10, 25, 50], onPageSizeChange: (size: number, to: number) => { setPageSize(size); setPage(to); } };
  return (
    <Stack>
      <Table variant="boxed" caption="Invoices" columns={columns} rows={pageOf(rows, page, pageSize)} rowKey={(invoice) => invoice.number} />
      {sizes ? <Pagination {...props} {...choose} /> : <Pagination {...props} />}
    </Stack>
  );
}

function Alone({ at = 1, ...props }: { at?: number; total: number; variant?: PaginationVariant } & Pick<ComponentProps<typeof Pagination>, "label">) {
  const [page, setPage] = useState(at);
  return <Pagination {...props} page={page} onPageChange={setPage} />;
}

function Beside() {
  const [{ page, pageSize }, set] = useState({ page: 3, pageSize: 10 });
  return (
    <Pagination
      label="With more beside it" total={96} page={page} pageSize={pageSize} rangeShown pageSizes={[10, 25, 50]}
      onPageChange={(to) => set({ page: to, pageSize })} onPageSizeChange={(size, to) => set({ page: to, pageSize: size })}
    />
  );
}

const VARIANTS = ["numbers", "compact"] as const satisfies readonly PaginationVariant[];
const TOTALS = ["96", "1000", "34", "7"] as const;

function Playground() {
  const [s, setS] = useState({ variant: "numbers" as PaginationVariant, total: "96" as (typeof TOTALS)[number], sizes: false, range: false });
  const set = (change: Partial<typeof s>) => setS((old) => ({ ...old, ...change }));
  return (
    <Stack>
      <form className="controls pagination-options" aria-label="Controls" onSubmit={(event) => event.preventDefault()}>
        <Choice label="Variant" value={s.variant} options={VARIANTS} onChange={(variant) => set({ variant })} />
        <Choice label="How many invoices" value={s.total} options={TOTALS} onChange={(total) => set({ total })} />
        <div className="switches"><Switch label="Rows per page" on={s.sizes} onChange={(sizes) => set({ sizes })} /><Switch label="Range" on={s.range} onChange={(range) => set({ range })} /></div>
      </form>
      <div id="stage"><Invoices variant={s.variant} total={Number(s.total)} sizes={s.sizes} range={s.range} /></div>
    </Stack>
  );
}

function Sample() {
  return (
    <Container as="main" className="page">
      <Stack gap="section">
        <Stack>
          <h1 className="font-heading-xlarge">Pagination</h1>
          <PageSettings />
          <Playground />
        </Stack>
        <Section title="A. Numbers" note="People can jump to a page. With many pages some are left out, but there are always seven places, so Next does not move.">
          <div id="numbers"><Stack>
            <Alone label="Few pages" total={34} at={2} />
            <Alone label="Start" total={200} />
            <Alone label="Middle" total={200} at={10} />
            <Alone label="End" total={200} at={20} />
            <Alone label="Very many pages" total={12500} at={625} />
          </Stack></div>
        </Section>
        <Section title="B. Compact" note="Only the page before and after. For short lists, and for tight places.">
          <div id="compact"><Alone label="Compact" variant="compact" total={96} at={3} /></div>
        </Section>
        <Section title="C. With more beside it" note="If you want them: how many rows people see, and which ones.">
          <div id="beside"><Beside /></div>
        </Section>
        <Section title="D. Little room" note="Numbers become compact by themselves.">
          <div className="pagination-narrow" id="narrow"><Alone label="Little room" total={96} at={3} /></div>
        </Section>
      </Stack>
    </Container>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Sample />);
