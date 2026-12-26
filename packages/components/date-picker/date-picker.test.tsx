// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { DateInput, type DateProblem } from "./date-input.tsx";
import { DatePicker, type FullRange } from "./date-picker.tsx";
import { dayOf, digitsOf, formOf, padded, pasted } from "./typed-date.ts";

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
const BASE = { label: "Start", today: "2026-12-09", locale: "en-GB" };
const show = (element: ReactElement) => act(() => root.render(element));
const find = <E extends HTMLElement = HTMLElement>(selector: string) => {
  const found = page.querySelector<E>(selector);
  assert.ok(found, selector);
  return found;
};
const trigger = () => find<HTMLButtonElement>("[aria-haspopup=dialog]");
const isOpen = () => trigger().getAttribute("aria-expanded") === "true";
const click = (element: HTMLElement) => act(() => { element.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 })); });
const day = (date: string) => find(`button[data-date="${date}"]`);
const shown = () => trigger().querySelector(".flow-word:not([data-off])")?.textContent;
const key = (element: HTMLElement, name: string, more: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...more });
  act(() => { element.dispatchEvent(event); });
  return event;
};
const input = () => find<HTMLInputElement>(".text-input-value > input");
const type = (text: string) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input(), text);
  input().dispatchEvent(new Event("input", { bubbles: true }));
});

test("a day: it opens on the value, a press chooses, closes and gives the focus back", () => {
  const values: string[] = [];
  show(<DatePicker {...BASE} name="start" defaultValue="2026-03-05" onValueChange={(value) => values.push(value)} />);
  assert.equal(shown(), "5 Mar 2026");
  click(trigger());
  // jsdom cannot give the focus to something in a popover. So this looks at the day that would get it.
  assert.deepEqual([isOpen(), day("2026-03-05").tabIndex], [true, 0]);
  click(day("2026-03-12"));
  assert.deepEqual([values, isOpen(), document.activeElement === trigger()], [["2026-03-12"], false, true]);
  assert.equal(find<HTMLInputElement>("input[name=start]").value, "2026-03-12");
});

test("a range is given once, when both days are chosen, and half a range is dropped", () => {
  const values: FullRange[] = [];
  show(<DatePicker {...BASE} range name="trip" onValueChange={(value) => values.push(value)} />);
  click(trigger());
  click(day("2026-12-14"));
  assert.deepEqual([isOpen(), values.length, shown()], [true, 0, "14 Dec 2026 –"]);
  key(day("2026-12-14"), "Escape");
  assert.deepEqual([isOpen(), shown()], [false, "Pick the first and last day"]);
  click(trigger());
  click(day("2026-12-17"));
  click(day("2026-12-14"));
  assert.deepEqual([isOpen(), values], [false, [{ from: "2026-12-14", to: "2026-12-17" }]]);
  assert.equal(find<HTMLInputElement>("input[name=trip]").value, "2026-12-14/2026-12-17");
});

test("Escape closes only the calendar, and a press or the focus elsewhere closes it too", () => {
  show(<><DatePicker {...BASE} /><button type="button" id="other">Other</button></>);
  assert.equal(key(trigger(), "ArrowDown").defaultPrevented, true);
  let reached = false;
  const outside = () => { reached = true; };
  document.body.addEventListener("keydown", outside);
  assert.equal(key(day("2026-12-09"), "Escape").defaultPrevented, true);
  document.body.removeEventListener("keydown", outside);
  assert.deepEqual([isOpen(), reached], [false, false]);
  click(trigger());
  act(() => { find("#other").dispatchEvent(new MouseEvent("pointerdown", { bubbles: true })); });
  assert.equal(isOpen(), false);
  click(trigger());
  act(() => find("#other").focus());
  assert.deepEqual([isOpen(), document.activeElement?.id], [false, "other"]);
});

test("it opens in a month with days that can be chosen", () => {
  show(<DatePicker {...BASE} min="2027-04-10" />);
  click(trigger());
  assert.ok(day("2027-04-10"));
});

test("the order, the mask and the letters follow the language", () => {
  assert.deepEqual(formOf("en-GB"), { order: ["day", "month", "year"], mask: "00/00/0000", placeholder: "DD/MM/YYYY" });
  assert.deepEqual([formOf("en-US").order[0], formOf("en-US").mask], ["month", "00/00/0000"]);
  assert.deepEqual([formOf("de").mask, formOf("de").placeholder], ["00.00.0000", "TT.MM.JJJJ"]);
  assert.equal(formOf("sv").mask, "0000-00-00");
  for (const locale of ["ar", "ja", "ko", "nl", "ms", "th", "fa", "bg"]) {
    const form = formOf(locale);
    assert.equal(dayOf(digitsOf("2026-12-25", form), form), "2026-12-25", locale);
    assert.equal(form.mask.length, form.placeholder.length, locale);
  }
});

test("only days that exist count, and short ways to type or paste them work", () => {
  const form = formOf("en-GB");
  assert.deepEqual([dayOf("31022026", form), dayOf("29022028", form), dayOf("2902", form)], [null, "2028-02-29", null]);
  assert.deepEqual([padded("5", form), padded("053", form), padded("05", form), padded("0", form)], ["05", "0503", "05", "0"]);
  assert.deepEqual([pasted("2026-12-25", form), pasted("5/3/2027", form), pasted(" 5.3.2027 ", form), pasted("25 Dec 2026", form), pasted("5/3/27", form)], ["25122026", "05032027", "05032027", null, null]);
});

test("a typed day is given as soon as it is right, and a problem shows after people leave", () => {
  const values: [string | null, DateProblem?][] = [];
  show(<DateInput {...BASE} name="start" max="2026-12-09" onValueChange={(...all) => values.push(all)} />);
  const message = () => page.querySelector(".text-input-message[data-open]")?.textContent;
  type("25");
  assert.deepEqual([values.at(-1), message(), input().getAttribute("aria-invalid")], [[null, "incomplete"], undefined, null]);
  type("25/12/2026");
  assert.deepEqual(values.at(-1), [null, "late"]);
  act(() => { input().focus(); input().blur(); });
  assert.deepEqual([message(), input().getAttribute("aria-invalid")], ["Enter 9 December 2026 or earlier", "true"]);
  type("");
  type("31/02/2026");
  act(() => { input().focus(); trigger().focus(); });
  assert.equal(message(), undefined, "the button is a part of the field");
  act(() => trigger().blur());
  assert.equal(message(), "This date does not exist. Check the day and the month");
  type("05/12/2026");
  assert.deepEqual([values.at(-1), input().getAttribute("aria-invalid"), find<HTMLInputElement>("input[name=start]").value], [["2026-12-05", undefined], null, "2026-12-05"]);
});

test("the button opens the calendar at the typed day, and a choice fills the field", () => {
  const values: (string | null)[] = [];
  show(<DateInput {...BASE} defaultValue="2027-03-05" onValueChange={(value) => values.push(value)} />);
  assert.equal(trigger().getAttribute("aria-label"), "Open the calendar");
  click(trigger());
  click(day("2027-03-12"));
  assert.deepEqual([input().value, values, isOpen(), document.activeElement === trigger()], ["12/03/2027", ["2027-03-12"], false, true]);
});

test("a value from outside is shown, and half a date survives a render", () => {
  show(<DateInput {...BASE} value="2026-12-25" />);
  assert.equal(input().value, "25/12/2026");
  type("25/12/202");
  show(<DateInput {...BASE} value={null} />);
  assert.equal(input().value, "25/12/202");
  show(<DateInput {...BASE} value="2027-01-02" />);
  assert.equal(input().value, "02/01/2027");
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
  const css = (read("date-picker.css") + read("../shared/popup.css")).replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "spacing", "sizing", "shape", "border", "elevation", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (css + tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|du|ea|sc|sh|di|bl|z)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb|\d(px|rem|ms)\b/i);
});
