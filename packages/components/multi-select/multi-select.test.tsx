// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { MultiSelect, type SelectOption } from "./multi-select.tsx";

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
const press = (key: string) => act(() => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });
const options = () => [...page.querySelectorAll<HTMLElement>("[role=option]")];
const words = () => button().querySelector(".visually-hidden")?.textContent;
const sent = () => [...page.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map((item) => item.value);

const RISKS: SelectOption[] = [
  { value: "third", label: "Damage to others", disabled: true },
  { value: "theft", label: "Theft" },
  { value: "fire", label: "Fire" },
  { value: "glass", label: "Glass" },
];

test("the list stays open, and the field reads and sends every answer", () => {
  const seen: string[][] = [];
  show(<MultiSelect label="Cover" name="risk" options={RISKS} onValueChange={(value) => seen.push(value)} />);
  act(() => button().click());
  act(() => options()[2]?.click());
  act(() => options()[1]?.click());
  assert.equal(isOpen(), true);
  assert.deepEqual([words(), sent(), seen.at(-1)], ["Fire, Theft", ["fire", "theft"], ["fire", "theft"]]);
  assert.equal(find("[role=listbox]").getAttribute("aria-multiselectable"), "true");
  act(() => options()[2]?.click());
  assert.deepEqual([options()[2]?.getAttribute("aria-selected"), sent()], ["false", ["theft"]]);
});

test("the keys choose, and Backspace removes the last answer", () => {
  show(<MultiSelect label="Cover" name="risk" options={RISKS} />);
  button().focus();
  for (const key of ["ArrowDown", " ", "ArrowDown", "Enter"]) press(key);
  assert.deepEqual([isOpen(), sent()], [true, ["theft", "fire"]]);
  press("Tab");
  assert.deepEqual([isOpen(), sent()], [false, ["theft", "fire"]], "Tab leaves, and changes nothing");
  press("Backspace");
  assert.deepEqual(sent(), ["theft"]);
});

test("a cross removes one, the clear button removes all, and an answer that is off stays", () => {
  show(<MultiSelect label="Cover" name="risk" options={RISKS} defaultValue={["third", "theft", "fire"]} clearLabel="Clear all" />);
  assert.ok(!page.querySelector("[aria-label='Remove Damage to others']"));
  act(() => find("[aria-label='Remove Theft']").click());
  assert.deepEqual([sent(), isOpen()], [["third", "fire"], false]);
  act(() => find("[aria-label='Clear all']").click());
  assert.deepEqual([sent(), document.activeElement === button()], [["third"], true]);
  button().focus();
  press("Backspace");
  assert.deepEqual(sent(), ["third"]);
});

/** jsdom has no popovers. It takes an open one for hidden, and a hidden field cannot have the focus. */
const seePopovers = () => { page.appendChild(document.createElement("style")).textContent = "[popover] { display: block !important }"; };

test("the search stays open while people choose, and a form resets the answers", async () => {
  show(<form><MultiSelect label="Cover" name="risk" options={RISKS} searchLabel="Search cover" defaultValue={["glass"]} /></form>);
  seePopovers();
  act(() => button().click());
  const search = find<HTMLInputElement>("[aria-label='Search cover']");
  assert.ok(document.activeElement === search, "the search has the focus");
  act(() => options()[1]?.click());
  assert.deepEqual([isOpen(), document.activeElement === search, sent()], [true, true, ["glass", "theft"]]);
  await act(async () => { find<HTMLFormElement>("form").reset(); await new Promise((done) => setTimeout(done, 0)); });
  assert.deepEqual(sent(), ["glass"]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
  const css = read("multi-select.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "elevation", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/tag-shape.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    if (name === "--press-motion") continue;
    assert.ok(name && (name.startsWith("--chip-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|sh)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb|\d(px|rem|em|ms)\b/i);
});
