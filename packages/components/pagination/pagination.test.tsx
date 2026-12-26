// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { pageOf, slots } from "./pages.ts";
import { Pagination, type PaginationProps } from "./pagination.tsx";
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

const text = (selector: string) => find(selector).textContent;
const button = (words: string) => {
  const found = [...page.querySelectorAll<HTMLButtonElement>(".pagination-pages button")].find((one) => (one.getAttribute("aria-label") ?? one.textContent) === words);
  assert.ok(found, words);
  return found;
};
const base = { label: "Pages of invoices", total: 96, onPageChange: () => {} };
const Pages = (props: Partial<PaginationProps>) => <Pagination {...({ page: 1, ...base, ...props } as PaginationProps)} />;

test("the numbers always take seven places, and a gap never hides only one page", () => {
  assert.deepEqual(slots(3, 7), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(slots(4, 10), [1, 2, 3, 4, 5, "gap-end", 10]);
  assert.deepEqual(slots(5, 10), [1, "gap-start", 4, 5, 6, "gap-end", 10]);
  assert.deepEqual(slots(7, 10), [1, "gap-start", 6, 7, 8, 9, 10]);
  for (let count = 8; count < 14; count++) {
    for (let at = 1; at <= count; at++) {
      const shown = slots(at, count);
      assert.equal(shown.length, 7);
      assert.ok(shown.includes(at));
      shown.forEach((slot, index) => {
        if (typeof slot === "string") assert.ok(Number(shown[index + 1]) - Number(shown[index - 1]) > 2, `${at} of ${count}`);
      });
    }
  }
});

test("it says where people are, also to a screen reader", () => {
  show(<Pages page={10} />);
  assert.equal(text("[role=status]"), "Showing 91 to 96 of 96");
  assert.equal(find("nav").getAttribute("aria-label"), "Pages of invoices");
  assert.equal(find("[aria-current=page]").getAttribute("aria-label"), "Page 10");
  assert.equal(text(".pagination-place"), "Page 10 of 10");
  assert.equal(find("[role=status]").className, "visually-hidden");
  show(<Pages page={10} rangeShown />);
  assert.match(find("[role=status]").className, /pagination-range/);
});

test("a press gives the page, but not for the page people are on", () => {
  const got: number[] = [];
  show(<Pages page={3} onPageChange={(to) => got.push(to)} />);
  for (const words of ["Previous", "Next", "Page 5", "Page 3"]) act(() => button(words).click());
  assert.deepEqual(got, [2, 4, 5]);
});

test("at the end Next does nothing and keeps the focus", () => {
  const got: number[] = [];
  const onPageChange = (to: number) => { got.push(to); };
  show(<Pages page={9} onPageChange={onPageChange} />);
  const next = button("Next");
  next.focus();
  show(<Pages page={10} onPageChange={onPageChange} />);
  act(() => next.click());
  assert.deepEqual(got, []);
  assert.equal(next.getAttribute("aria-disabled"), "true");
  assert.equal(document.activeElement, next);
});

test("another number of rows keeps the first row that people saw", () => {
  const got: number[][] = [];
  show(<Pages page={6} pageSizes={[10, 25]} onPageSizeChange={(...all) => got.push(all)} />);
  act(() => find("[role=combobox]").click());
  const option = [...document.querySelectorAll<HTMLElement>("[role=option]")].find((one) => one.textContent?.trim() === "25");
  act(() => option?.click());
  assert.deepEqual(got, [[25, 3]], "row 51 is on page 3 of 25");
});

test("few rows need no pages, and none need nothing", () => {
  show(<Pages total={7} rangeShown pageSizes={[10, 25]} onPageSizeChange={() => {}} />);
  assert.equal(text(".pagination"), "Showing 1 to 7 of 7");
  show(<Pages total={7} />);
  assert.equal(page.textContent, "");
  show(<Pages total={0} />);
  assert.equal(page.textContent, "");
});

test("a page that is gone gives the last one", () => {
  show(<Pages page={12} />);
  assert.equal(text("[role=status]"), "Showing 91 to 96 of 96");
  assert.deepEqual(pageOf([1, 2, 3, 4, 5], 9, 2), [5]);
  assert.deepEqual(pageOf([], 1, 2), []);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("pagination.css").replace(/\/\*[^]*?\*\/|@container.*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion", "elevation"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--(?!button-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
