// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Listbox, type SelectOptions } from "./listbox.tsx";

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
const list = () => find("[role=listbox]");
const press = (key: string) => act(() => { list().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });
const active = () => document.getElementById(list().getAttribute("aria-activedescendant") ?? "")?.textContent;
const options = () => [...page.querySelectorAll<HTMLElement>("[role=option]")];
const sent = () => [...page.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map((item) => item.value);

const LANGUAGES: SelectOptions = [
  { label: "European", options: [{ value: "en", label: "English" }, { value: "fr", label: "French", disabled: true }, { value: "es", label: "Spanish" }] },
  { label: "Asian", options: [{ value: "hi", label: "Hindi" }] },
];

test("it is named, its groups are named, and an error belongs to it", () => {
  show(<Listbox label="Language" required options={LANGUAGES} status="danger" statusLabel="Choose one" />);
  const name = (element: Element) => document.getElementById(element.getAttribute("aria-labelledby") ?? "")?.firstChild?.textContent;
  assert.equal(name(list()), "Language");
  assert.deepEqual([...page.querySelectorAll("[role=group]")].map(name), ["European", "Asian"]);
  assert.deepEqual([list().getAttribute("aria-invalid"), list().getAttribute("aria-required")], ["true", "true"]);
});

test("the arrow keys only move, across groups, and Space chooses", () => {
  show(<Listbox label="Language" name="language" options={LANGUAGES} defaultValue="en" />);
  act(() => list().focus());
  press("Home");
  press("ArrowDown");
  assert.deepEqual([active(), sent()], ["Spanish", ["en"]], "it passes what is off");
  press("ArrowDown");
  press(" ");
  assert.deepEqual([active(), sent()], ["Hindi", ["hi"]]);
  press("s");
  assert.equal(active(), "Spanish");
});

test("with `multiple`, a click adds or removes, and what is off does nothing", () => {
  const seen: string[][] = [];
  show(<Listbox label="Language" name="language" multiple options={LANGUAGES} onValueChange={(value) => seen.push(value)} />);
  for (const index of [3, 0, 1, 3]) act(() => options()[index]?.click());
  assert.deepEqual([seen, sent()], [[["hi"], ["hi", "en"], ["en"]], ["en"]]);
  assert.equal(list().getAttribute("aria-multiselectable"), "true");
});

test("disabled: nothing reacts and nothing is sent", () => {
  show(<form><Listbox label="Language" name="language" disabled options={LANGUAGES} defaultValue="en" /></form>);
  act(() => options()[3]?.click());
  press("ArrowDown");
  assert.deepEqual([options()[0]?.getAttribute("aria-selected"), list().getAttribute("tabindex")], ["true", null]);
  assert.deepEqual([...new FormData(find<HTMLFormElement>("form")).keys()], []);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
  const css = read("listbox.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "elevation", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    if (name === "--press-motion") continue;
    assert.ok(name && (name.startsWith("--chip-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|sh)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb|\d(px|rem|em|ms)\b/i);
});
