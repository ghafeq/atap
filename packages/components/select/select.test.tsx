// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { TextInput } from "../text-input/text-input.tsx";
import { placeList } from "./place-list.ts";
import { Select, type SelectOption, type SelectOptions } from "./select.tsx";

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
const button = () => find<HTMLButtonElement>("[role=combobox]");
const isOpen = () => button().getAttribute("aria-expanded") === "true";
const active = () => document.getElementById(button().getAttribute("aria-activedescendant") ?? "")?.textContent;
/** The words that are true now, without the ones that are leaving. */
const shown = () => button().querySelector(".flow-word:not([data-off])")?.textContent;
const press = (key: string, more: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more });
  act(() => { button().dispatchEvent(event); });
  return event;
};

const FRUIT: SelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry", short: "Ch" },
  { value: "apricot", label: "Apricot" },
];

test("it has the name and the description of its field, and says what is chosen", () => {
  show(<Select label="Fruit" hint="Pick one." required options={FRUIT} status="danger" statusLabel="Choose a fruit" />);
  assert.equal(document.getElementById(button().getAttribute("aria-labelledby") ?? "")?.firstChild?.textContent, "Fruit");
  assert.deepEqual([shown(), button().getAttribute("aria-invalid"), button().getAttribute("aria-required")], ["Choose", "true", "true"]);
  assert.deepEqual(button().getAttribute("aria-describedby")?.split(" ").map((id) => document.getElementById(id)?.textContent), ["Pick one.", "Choose a fruit"]);
  act(() => find("label").click());
  assert.deepEqual([document.activeElement === button(), isOpen()], [true, false], "the label only gives the focus");
});

test("a click opens it, a click on an option chooses, and one that is off does nothing", () => {
  const values: string[] = [];
  show(<Select label="Fruit" name="fruit" options={FRUIT} onValueChange={(value) => values.push(value)} />);
  act(() => button().click());
  assert.equal(isOpen(), true);
  window.dispatchEvent(new Event("resize"));
  const options = [...page.querySelectorAll<HTMLElement>("[role=option]")];
  act(() => options[1]?.click());
  assert.equal(isOpen(), true);
  act(() => options[2]?.click());
  assert.deepEqual([isOpen(), shown(), values, find<HTMLInputElement>("input").value], [false, "Ch", ["cherry"], "cherry"]);
  assert.equal(options[2]?.getAttribute("aria-selected"), "true");
  act(() => button().click());
  act(() => { document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })); });
  assert.equal(isOpen(), false, "a press outside closes it");
});

test("the keys move, choose and leave, and pass what is off", () => {
  show(<Select label="Fruit" options={FRUIT} />);
  press("ArrowDown");
  assert.deepEqual([isOpen(), active()], [true, "Apple"]);
  press("ArrowDown");
  assert.equal(active(), "Cherry");
  press("End");
  press("ArrowDown");
  assert.equal(active(), "Apricot", "it stops at the end");
  const escape = press("Escape");
  assert.deepEqual([isOpen(), shown(), escape.defaultPrevented], [false, "Choose", true]);
  press("End");
  press("Enter");
  assert.deepEqual([isOpen(), shown()], [false, "Apricot"]);
  press("Home");
  assert.equal(press("Tab").defaultPrevented, false);
  assert.deepEqual([isOpen(), shown()], [false, "Apple"], "Tab keeps it and goes on");
});

test("typing finds an option, and the same letter goes to the next one", async () => {
  show(<Select label="Fruit" options={FRUIT} />);
  press("a");
  assert.equal(active(), "Apple");
  press("a");
  assert.equal(active(), "Apricot");
  await act(() => new Promise((done) => setTimeout(done, 520)));
  press("c");
  press("h");
  assert.equal(active(), "Cherry");
});

test("groups have a name, and the keys go through all of them", () => {
  const groups: SelectOptions = [{ label: "Red", options: [{ value: "r", label: "Ruby" }] }, { label: "Blue", options: [{ value: "b", label: "Navy" }] }];
  show(<Select label="Colour" options={groups} defaultValue="r" />);
  press("ArrowDown");
  press("ArrowDown");
  assert.equal(active(), "Navy");
  const names = [...page.querySelectorAll("[role=group]")].map((group) => document.getElementById(group.getAttribute("aria-labelledby") ?? "")?.textContent);
  assert.deepEqual(names, ["Red", "Blue"]);
});

test("inside a field it has a name of its own, and the field still gets the focus", () => {
  const select = { label: "Currency", name: "currency", options: FRUIT, defaultValue: "cherry" };
  show(<TextInput label="Amount" prefix="$" selectBefore={select} />);
  assert.equal(button().getAttribute("aria-label"), "Currency");
  const box = find(".text-input-box");
  assert.deepEqual([box.getAttribute("role"), document.getElementById(box.getAttribute("aria-labelledby") ?? "")?.textContent], ["group", "Amount"]);
  act(() => find(".text-input-affix").click());
  assert.equal(document.activeElement, find(".text-input-value > input"));
  show(<TextInput label="Amount" disabled selectBefore={select} />);
  assert.equal(button().disabled, true);
  show(<TextInput label="Amount" readOnly defaultValue="5" selectBefore={select} />);
  assert.equal(page.querySelector("[role=combobox]"), null);
  assert.equal(find(".text-input-affix").textContent, "Ch");
});

test("read-only shows the answer and sends it, but nothing opens", () => {
  show(<form><Select label="Fruit" name="fruit" options={FRUIT} value="apple" readOnly /></form>);
  const field = find<HTMLInputElement>("[role=combobox]");
  assert.deepEqual([field.value, field.readOnly, field.getAttribute("aria-readonly")], ["Apple", true, "true"]);
  assert.equal(page.querySelector("button"), null);
  assert.equal(page.querySelector("[role=listbox]"), null);
  assert.equal(new FormData(find<HTMLFormElement>("form")).get("fruit"), "apple");
});

test("resetting the form brings the first choice back", () => {
  show(<form><Select label="Fruit" options={FRUIT} defaultValue="apple" /></form>);
  press("End");
  press("Enter");
  assert.equal(shown(), "Apricot");
  act(() => find<HTMLFormElement>("form").reset());
  assert.equal(shown(), "Apple");
});

test("the list goes above when there is more room, and never leaves the window", () => {
  const view = { width: 400, height: 600 };
  const list = { width: 200, height: 240 };
  assert.deepEqual(placeList({ left: 20, top: 100, width: 100, height: 32 }, list, 4, false, view), { up: false, room: 460, left: 20, top: 136 });
  assert.deepEqual(placeList({ left: 20, top: 500, width: 100, height: 32 }, list, 4, false, view), { up: true, room: 492, left: 20, top: 256 });
  assert.equal(placeList({ left: 280, top: 100, width: 100, height: 32 }, list, 4, true, view).left, 180, "it ends where the field ends");
  assert.equal(placeList({ left: 300, top: 100, width: 90, height: 32 }, list, 4, false, view).left, 196);
});

/** jsdom has no popovers. It takes an open one for hidden, and a hidden field cannot have the focus. */
const seePopovers = () => { page.appendChild(document.createElement("style")).textContent = "[popover] { display: block !important }"; };

test("search: it takes the focus, ignores accents, drops empty groups and says when there is nothing", () => {
  const places: SelectOptions = [
    { label: "Africa", options: [{ value: "ci", label: "Côte d’Ivoire" }, { value: "ke", label: "Kenya" }] },
    { label: "Asia", options: [{ value: "jp", label: "Japan" }] },
  ];
  show(<Select label="Country" name="country" options={places} searchLabel="Search countries" />);
  seePopovers();
  act(() => button().click());
  const field = find<HTMLInputElement>("[aria-label='Search countries']");
  assert.ok(document.activeElement === field, "the search has the focus");
  const type = (text: string) => act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, text);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const key = (name: string) => act(() => { field.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true })); });
  const left = () => [...page.querySelectorAll("[role=option]")].map((option) => option.textContent);
  type("xyz");
  assert.deepEqual([left(), find(".select-none").textContent], [[], "Nothing found"]);
  key("Enter");
  assert.equal(isOpen(), true, "there is nothing to choose, so it stays");
  type("COTE");
  assert.deepEqual([left(), page.querySelectorAll("[role=group]").length], [["Côte d’Ivoire"], 1]);
  assert.equal(document.getElementById(field.getAttribute("aria-activedescendant") ?? "")?.textContent, "Côte d’Ivoire");
  key("Enter");
  assert.deepEqual([isOpen(), shown(), find<HTMLInputElement>("input[type=hidden]").value, page.ownerDocument.activeElement?.id === button().id], [false, "Côte d’Ivoire", "ci", true]);
  press("j");
  assert.deepEqual([isOpen(), field.value, left()], [true, "j", ["Japan"]], "a letter on the closed field starts the search");
  key("Escape");
  assert.deepEqual([isOpen(), shown()], [false, "Côte d’Ivoire"]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
  const css = read("select.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "elevation", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--select-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|sh)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb|\d(px|rem|em|ms)\b/i);
});
