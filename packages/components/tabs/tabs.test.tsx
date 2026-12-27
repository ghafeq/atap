// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { type Tab, Tabs } from "./tabs.tsx";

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
const all = () => [...page.querySelectorAll<HTMLButtonElement>("[role=tab]")];
const chosen = () => all().filter((tab) => tab.ariaSelected === "true" || tab.getAttribute("aria-selected") === "true").map((tab) => tab.textContent).join();
const content = () => [...page.querySelectorAll<HTMLElement>("[role=tabpanel]:not([hidden])")].map((panel) => panel.textContent).join();
const press = (key: string) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  act(() => { (document.activeElement ?? page).dispatchEvent(event); });
  return event;
};

const TABS: Tab[] = [
  { value: "a", label: "Details", content: "All details" },
  { value: "b", label: "Photos", content: "All photos", disabled: true },
  { value: "c", label: "Messages", content: "All messages", count: 120, countLabel: "120 new" },
];

test("it is a named list of tabs, each with its content, and the first one is chosen", () => {
  show(<Tabs label="Claim" tabs={TABS} />);
  assert.equal(page.querySelector("[role=tablist]")?.getAttribute("aria-label"), "Claim");
  assert.deepEqual([chosen(), content()], ["Details", "All details"]);
  for (const tab of all()) assert.equal(document.getElementById(tab.getAttribute("aria-controls") ?? "")?.getAttribute("aria-labelledby"), tab.id);
  assert.deepEqual(all().map((tab) => tab.tabIndex), [0, -1, -1], "one stop for the Tab key");
});

test("a press chooses, tells the product, and says nothing when it is chosen already", () => {
  const values: string[] = [];
  show(<Tabs label="Claim" tabs={TABS} onValueChange={(value) => values.push(value)} />);
  act(() => all()[2]?.click());
  act(() => all()[2]?.click());
  act(() => all()[1]?.click());
  assert.deepEqual([values, content()], [["c"], "All messages"]);
  assert.equal(page.querySelector(".tabs")?.hasAttribute("data-slides"), false, "without a size, nothing slides");
});

test("the arrow keys choose, go around, and pass a tab that is off", () => {
  show(<Tabs label="Claim" tabs={TABS} />);
  act(() => all()[0]?.focus());
  assert.equal(press("ArrowRight").defaultPrevented, true);
  assert.deepEqual([content(), document.activeElement === all()[2]], ["All messages", true]);
  press("ArrowRight");
  assert.equal(content(), "All details");
  press("End");
  assert.equal(content(), "All messages");
  assert.equal(press("ArrowDown").defaultPrevented, false, "a row leaves up and down to the page");
});

test("a column uses up and down, and from right to left the row turns around", () => {
  show(<Tabs label="Claim" orientation="vertical" tabs={TABS} />);
  assert.equal(page.querySelector("[role=tablist]")?.getAttribute("aria-orientation"), "vertical");
  act(() => all()[0]?.focus());
  press("ArrowDown");
  assert.equal(content(), "All messages");
  const three = ["a", "b", "c"].map((value) => ({ value, label: value, content: value }));
  show(<div style={{ direction: "rtl" }}><Tabs label="Letters" tabs={three} /></div>);
  act(() => all()[0]?.focus());
  press("ArrowLeft");
  assert.equal(content(), "b");
});

test("the product can keep the value, and a tab that is gone gives way to the first one", () => {
  show(<Tabs label="Claim" tabs={TABS} value="a" />);
  act(() => all()[2]?.click());
  assert.equal(content(), "All details");
  show(<Tabs label="Claim" tabs={TABS} value="c" />);
  assert.equal(content(), "All messages");
  show(<Tabs label="Claim" tabs={TABS.slice(0, 2)} value="c" />);
  assert.equal(content(), "All details");
});

test("a logo is decorative, because the label says the same", () => {
  show(<Tabs label="Pay with" tabs={[{ value: "a", label: "PayPal", logo: { href: "/logos.svg#paypal", ratio: 0.75 }, content: "A" }]} />);
  assert.equal(page.querySelector(".logo")?.getAttribute("aria-hidden"), "true");
  assert.equal(page.querySelector("[role=tab]")?.textContent, "PayPal");
});

test("a large number is short, and its label says the rest", () => {
  show(<Tabs label="Claim" tabs={TABS} />);
  assert.equal(all()[2]?.querySelector(".status-tag")?.textContent, "99+");
  assert.equal(all()[2]?.querySelector(".status-tag")?.getAttribute("aria-hidden"), "true");
  assert.equal(all()[2]?.querySelector(".visually-hidden")?.textContent, "120 new");
});

test("without words, every tab still has a name and a tooltip", () => {
  show(<Tabs label="View" iconOnly tabs={[{ value: "s", label: "Search", icon: "search", content: "Search" }, { value: "d", label: "Dates", icon: "calendar", content: "Dates" }]} />);
  assert.deepEqual(all().map((tab) => tab.getAttribute("aria-label")), ["Search", "Dates"]);
  assert.deepEqual([...page.querySelectorAll(".tooltip-words")].map((words) => words.textContent), ["Search", "Dates"]);
});

test("the scroll bar shows only if the tabs do not fit, and dragging it moves the row but chooses nothing", () => {
  show(<Tabs label="Claim" tabs={TABS} />);
  const row = page.querySelector<HTMLElement>(".tabs-scroller")!;
  const bar = page.querySelector<HTMLElement>(".tabs-scroll")!;
  assert.equal(bar.hidden, true);
  Object.defineProperties(row, { scrollWidth: { value: 400 }, clientWidth: { value: 200 } });
  // jsdom has no real pointer to follow.
  bar.setPointerCapture = () => {};
  bar.getBoundingClientRect = () => new DOMRect(0, 0, 200, 12);
  bar.firstElementChild!.getBoundingClientRect = () => new DOMRect(0, 0, 100, 4);
  act(() => { row.dispatchEvent(new Event("scroll", { bubbles: true })); });
  assert.deepEqual([bar.hidden, bar.style.getPropertyValue("--tabs-thumb")], [false, "0.5"]);
  const point = (type: string, clientX: number) => act(() => { bar.dispatchEvent(new PointerEvent(type, { clientX, button: 0, bubbles: true })); });
  point("pointerdown", 50);
  assert.equal(bar.dataset.held, "");
  point("pointermove", 80);
  assert.equal(row.scrollLeft, 60, "30 of the 100 pixels are 60 of the 200 that are hidden");
  point("pointerup", 80);
  point("pointermove", 120);
  assert.deepEqual([row.scrollLeft, bar.dataset.held, chosen()], [60, undefined, "Details"]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  // The condition of a media query cannot use a token.
  const css = read("tabs.css").replace(/\/\*[^]*?\*\/|@media [^{]*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--(?!tabs-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
