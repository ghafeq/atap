// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Calendar, type DateRange } from "./calendar.tsx";
import { addDays, addMonths, stretch, weekday, weekStartOf } from "./dates.ts";
import { barsOf, outline } from "./shape.ts";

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
const day = (date: string) => {
  const found = page.querySelector<HTMLButtonElement>(`.calendar-month:not([data-leaves]) [data-date="${date}"]`);
  assert.ok(found, date);
  return found;
};
const click = (date: string) => act(() => day(date).click());
const title = () => page.querySelector(".calendar-title .flow-word:not([data-off])")?.textContent;
const focused = () => (document.activeElement as HTMLElement).dataset.date;
const press = (key: string, more: KeyboardEventInit = {}) =>
  act(() => { document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more })); });
const chosen = () => [...page.querySelectorAll("[aria-selected=true] [data-date]")].map((button) => (button as HTMLElement).dataset.date);
const BASE = { label: "Start", locale: "en-GB", today: "2026-12-25" } as const;
const weekend = (date: string) => ["2026-12-25", "2027-01-01"].includes(date) || [0, 6].includes(weekday(date));

test("days and months are counted without a time zone", () => {
  assert.equal(addDays("2026-03-28", 2), "2026-03-30");
  assert.deepEqual([addMonths("2026-01-31", 1), addMonths("2028-01-31", 1), addMonths("2026-01-15", -1)], ["2026-02-28", "2028-02-29", "2025-12-15"]);
  assert.deepEqual([weekStartOf("en-US"), weekStartOf("en-GB")], [0, 1]);
});

test("free days that touch the choice make it longer", () => {
  assert.deepEqual(stretch({ from: "2026-12-28", to: "2026-12-31" }, weekend), { from: "2026-12-25", to: "2027-01-03", days: 10, spent: 4 });
  assert.deepEqual(stretch({ from: "2026-12-15", to: "2026-12-16" }, weekend), { from: "2026-12-15", to: "2026-12-16", days: 2, spent: 2 });
  assert.equal(stretch({ from: "2026-12-26", to: "2026-12-27" }, weekend).days, 2, "only free days: nothing to add");
});

test("one day: it has a full name, and a press chooses it", () => {
  const values: string[] = [];
  show(<Calendar {...BASE} onValueChange={(value) => values.push(value)} freeDays={weekend} unavailable={(date) => date === "2026-12-10"} />);
  assert.equal(title(), "December 2026");
  assert.equal(day("2026-12-25").getAttribute("aria-label"), "Friday, 25 December 2026, today");
  click("2026-12-10");
  click("2026-12-14");
  assert.deepEqual([values, chosen()], [["2026-12-14"], ["2026-12-14"]]);
});

test("a range takes two presses, in any order, and a third starts again", () => {
  const values: DateRange[] = [];
  show(<Calendar {...BASE} range onValueChange={(value) => values.push(value)} />);
  click("2026-12-17");
  click("2026-12-15");
  assert.deepEqual(chosen(), ["2026-12-15", "2026-12-16", "2026-12-17"]);
  assert.match(day("2026-12-17").getAttribute("aria-label") ?? "", /last day$/);
  click("2026-12-16");
  assert.deepEqual(values, [{ from: "2026-12-17", to: null }, { from: "2026-12-15", to: "2026-12-17" }, { from: "2026-12-16", to: null }]);
});

test("the keys go through days, weeks, months and years, and stop at the limits", () => {
  show(<Calendar {...BASE} max="2027-12-31" />);
  assert.equal(page.querySelectorAll(".calendar-day[tabindex='0']").length, 1);
  act(() => day("2026-12-25").focus());
  press("ArrowRight");
  press("ArrowDown");
  assert.deepEqual([focused(), title()], ["2027-01-02", "January 2027"]);
  press("Home");
  assert.equal(focused(), "2026-12-28");
  press("End");
  press("PageUp");
  assert.deepEqual([focused(), title()], ["2026-12-03", "December 2026"]);
  press("PageDown", { shiftKey: true });
  press("PageDown", { shiftKey: true });
  assert.equal(focused(), "2027-12-31");
});

test("the buttons change the month, and stop at the limits", async () => {
  show(<Calendar {...BASE} min="2026-12-10" max="2027-01-20" />);
  const [previous, next] = page.querySelectorAll<HTMLButtonElement>(".calendar-head button");
  assert.deepEqual([previous?.disabled, next?.getAttribute("aria-label")], [true, "Next month"]);
  await act(async () => { next?.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 })); });
  assert.deepEqual([title(), page.querySelectorAll<HTMLButtonElement>(".calendar-head button")[1]?.disabled], ["January 2027", true]);
  assert.equal(page.querySelectorAll(".calendar-month").length, 1, "the old month is gone");
});

test("a drag moves a range, and Escape puts it back", () => {
  const values: DateRange[] = [];
  show(<Calendar {...BASE} range defaultValue={{ from: "2026-12-14", to: "2026-12-17" }} onValueChange={(value) => values.push(value)} />);
  const point = (type: string, target: EventTarget) => act(() => { target.dispatchEvent(new MouseEvent(type, { bubbles: true, button: 0 })); });
  const down = (date: string) => act(() => {
    const event = new MouseEvent("pointerdown", { bubbles: true, button: 0 });
    day(date).dispatchEvent(Object.assign(event, { isPrimary: true, pointerType: "touch" }));
  });
  const over = (date: string) => { document.elementFromPoint = () => day(date); point("pointermove", window); };
  down("2026-12-15");
  over("2026-12-29");
  assert.deepEqual([chosen()[0], chosen().length, values.length], ["2026-12-28", 4, 0], "it is saved on release");
  act(() => { window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
  assert.equal(chosen()[0], "2026-12-14");
  down("2026-12-15");
  over("2026-12-29");
  point("pointerup", window);
  assert.deepEqual(values, [{ from: "2026-12-28", to: "2026-12-31" }]);
  // The click that ends the drag chooses nothing, but Enter after it does.
  act(() => { day("2026-12-29").dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 })); });
  assert.equal(values.length, 1);
  act(() => { day("2026-12-29").dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 })); });
  assert.deepEqual(values[1], { from: "2026-12-29", to: null });
});

test("the shape is one outline over weeks, and two where the weeks do not touch", () => {
  const grid = { width: 70, rowHeight: 10, pitch: 12, radius: 2 };
  assert.deepEqual(barsOf(4, 9), [{ row: 0, from: 4, to: 7 }, { row: 1, from: 0, to: 2 }]);
  const parts = (from: number, to: number) => outline(barsOf(from, to), grid).split("M").length - 1;
  assert.deepEqual([parts(4, 9), parts(4, 14), parts(3, 4)], [2, 1, 1]);
  const turns = (path: string) => [...path.matchAll(/ 0 0 ([01]) /g)].map(([, turn]) => turn).join("");
  assert.equal(turns(outline(barsOf(4, 14), grid)), "111101", "one corner goes inwards");
});

test("the first and the last day are solid, the days between are not, and the length is in words", () => {
  const drawn = (layer: string) => [...page.querySelectorAll<HTMLElement>(`.calendar-${layer}`)].filter((shape) => shape.style.clipPath.startsWith("path")).length;
  const words = () => [page.querySelector(".calendar-summary")?.textContent, page.querySelector("[role=status]")?.textContent].map((text) => text?.replace(/\s/g, " "));
  show(<Calendar {...BASE} range />);
  assert.deepEqual([words(), drawn("chosen"), drawn("between")], [["Pick the first day", "Pick the first day"], 0, 0]);
  click("2026-12-26");
  assert.deepEqual([words()[0], drawn("chosen")], ["Pick the last day", 1]);
  act(() => { day("2026-12-28").dispatchEvent(new MouseEvent("pointerover", { bubbles: true })); });
  assert.deepEqual(words(), ["26 – 28 Dec · 3 days", "Pick the last day"], "pointing is shown, but not announced");
  click("2027-01-09");
  assert.match(words()[1] ?? "", /^26 Dec 2026 – 9 Jan 2027 · 15 days$/);
  assert.deepEqual([drawn("chosen"), drawn("between"), drawn("free")], [2, 1, 0]);
  click("2026-12-14");
  click("2026-12-14");
  assert.deepEqual([words()[0], drawn("chosen")], ["14 Dec · 1 day", 1]);
  show(<Calendar key="one" {...BASE} defaultValue="2026-12-14" freeDays={weekend} />);
  assert.deepEqual([words()[0], drawn("chosen"), drawn("between"), drawn("free")], [undefined, 1, 0, 0]);
});

test("special days have a dot for each kind, a tooltip in words, and a legend", () => {
  const legend = [{ kind: "public", label: "Public holiday" }, { kind: "state", label: "State holiday" }];
  const marks = (date: string) => (date === "2026-12-11" ? [{ kind: "state", name: "Birthday of the Sultan" }, { kind: "public", name: "Test day" }] : undefined);
  show(<Calendar {...BASE} legend={legend} marks={marks} />);
  const button = day("2026-12-11");
  assert.deepEqual([...button.querySelectorAll<HTMLElement>(".calendar-dot")].map((dot) => dot.dataset.kind), ["1", "2"], "in the order of the legend");
  assert.equal(document.getElementById(button.getAttribute("aria-describedby") ?? "")?.textContent, "Birthday of the Sultan\nTest day", "the tooltip only gives the names");
  assert.match(button.getAttribute("aria-label") ?? "", /2026, Public holiday, State holiday$/);
  assert.deepEqual([...page.querySelectorAll(".calendar-legend li")].map((item) => item.textContent), ["Public holiday", "State holiday"]);
  assert.equal(day("2026-12-12").hasAttribute("aria-describedby"), false);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
  const css = read("calendar.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "elevation", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/press.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--calendar-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|sh|di|bl|z)-/);
  }
  assert.doesNotMatch(css.replace(/@container.*/g, ""), /#[0-9a-f]{3}|rgb|\d(px|rem|ms)\b/i);
});
