// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Table, type TableColumn, type TableProps } from "./table.tsx";
import { VerticalTable } from "./vertical-table.tsx";
const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let page: HTMLElement;
let root: Root;
beforeEach(() => {
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
});

const show = (element: ReactElement) => act(() => root.render(element));
const find = <E extends HTMLElement = HTMLElement>(selector: string) => {
  const found = page.querySelector<E>(selector);
  assert.ok(found, selector);
  return found;
};

interface Invoice { number: string; amount: number }
const rows: Invoice[] = [{ number: "A-2", amount: 5 }, { number: "A-3", amount: 7 }];
const columns: [TableColumn<Invoice>, ...TableColumn<Invoice>[]] = [
  { id: "number", header: "Invoice", kind: "code", cell: (row) => row.number, footer: "Total" },
  { id: "amount", header: "Amount", kind: "number", cell: (row) => row.amount, footer: 12 },
  { id: "actions", header: "Actions", headerHidden: true, kind: "action", cell: (row) => <button type="button">Open {row.number}</button> },
];
const Invoices = (props: Partial<TableProps<Invoice>>) => <Table caption="Invoices" columns={columns} rows={rows} rowKey={(row) => row.number} {...props} />;
const texts = (selector: string) => [...page.querySelectorAll(selector)].map((cell) => cell.textContent);

test("columns and rows have headings that screen readers can use", () => {
  show(<Invoices />);
  assert.deepEqual(texts("thead th[scope=col]"), ["Invoice", "Amount", "Actions"]);
  assert.deepEqual(texts("tbody th[scope=row]"), ["A-2", "A-3"]);
  assert.deepEqual(texts("tbody td"), ["5", "Open A-2", "7", "Open A-3"]);
  assert.equal(document.getElementById(find("table").getAttribute("aria-labelledby") ?? "")?.textContent, "Invoices");
});

test("a hidden caption and a hidden heading are still there for screen readers", () => {
  show(<Invoices captionHidden />);
  assert.equal(find(".table > .visually-hidden").textContent, "Invoices");
  assert.equal(find("thead .visually-hidden").textContent, "Actions");
});

test("the total only shows if a column has one", () => {
  show(<Invoices />);
  assert.deepEqual([...texts("tfoot th[scope=row]"), ...texts("tfoot td")], ["Total", "12", ""]);
  const [first] = columns;
  show(<Invoices columns={[{ ...first, footer: undefined }]} />);
  assert.equal(page.querySelector("tfoot"), null);
});

test("without rows it says so over all columns, and shows no total", () => {
  show(<Invoices rows={[]} empty="No invoices yet." />);
  assert.equal(find<HTMLTableCellElement>("tbody td").colSpan, 3);
  assert.deepEqual(texts("tbody td"), ["No invoices yet."]);
  assert.equal(page.querySelector("tfoot"), null);
});

test("it is a stop for the Tab key only while columns are out of sight", () => {
  show(<Invoices />);
  const box = find(".table-scroller");
  assert.equal(box.hasAttribute("tabindex"), false);
  const at = (scrollLeft: number, scrollWidth: number) => {
    for (const [name, value] of Object.entries({ scrollWidth, clientWidth: 200, scrollLeft })) Object.defineProperty(box, name, { value, configurable: true, writable: true });
    act(() => void box.dispatchEvent(new Event("scroll")));
    return [box.getAttribute("tabindex"), box.hasAttribute("data-before"), box.hasAttribute("data-after")];
  };
  assert.deepEqual(at(0, 500), ["0", false, true]);
  assert.deepEqual(at(-100, 500), ["0", true, true], "from right to left the browser counts down");
  assert.deepEqual(at(300, 500), ["0", true, false]);
  assert.deepEqual(at(0, 200), [null, false, false]);
});

test("in a vertical table each name is the heading of its row", () => {
  show(<VerticalTable caption="Invoice A-2" details={[{ id: "number", label: "Number", kind: "code", value: "A-2" }, { id: "due", label: "Due", value: "May 1" }]} />);
  assert.deepEqual(texts("tbody th[scope=row]"), ["Number", "Due"]);
  assert.deepEqual(texts("td"), ["A-2", "May 1"]);
  assert.equal(find("td").className, "font-code");
  assert.equal(page.querySelector("thead"), null);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("table.css").replace(/\/\*[^]*?\*\/|@container.*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion", "elevation"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--(?!table-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
