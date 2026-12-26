// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { type TagOption, TagSelect } from "./tag-select.tsx";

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
const button = () => page.querySelector<HTMLButtonElement>("[role=combobox]")!;
const tag = () => button().querySelector<HTMLElement>(".status-tag")!;
const words = () => button().querySelector(".status-tag-content:not([data-off]) .flow-word:not([data-off])")?.textContent;
const isOpen = () => button().getAttribute("aria-expanded") === "true";
const press = (key: string) => act(() => { button().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });
const row = (text: string) => [...page.querySelectorAll<HTMLElement>("[role=option]")].find((item) => item.textContent === text)!;

const STATES: TagOption[] = [
  { value: "new", label: "New", status: "info" },
  { value: "yes", label: "Approved", status: "success" },
  { value: "no", label: "Declined", status: "danger", disabled: true },
];

test("it is a named select, and every option is a tag", () => {
  show(<TagSelect label="Status" options={STATES} defaultValue="new" />);
  assert.deepEqual([button().getAttribute("aria-label"), words(), tag().dataset.status], ["Status", "New", "info"]);
  assert.deepEqual([...page.querySelectorAll<HTMLElement>("[role=option] .status-tag")].map((t) => [t.textContent, t.dataset.status]), [["New", "info"], ["Approved", "success"], ["Declined", "danger"]]);
});

test("a press opens the list, and choosing changes the tag, the form and tells the product", () => {
  const values: string[] = [];
  show(<form><TagSelect label="Status" name="state" options={STATES} defaultValue="new" onValueChange={(value) => values.push(value)} /></form>);
  act(() => button().click());
  assert.equal(isOpen(), true);
  act(() => row("Declined").click());
  assert.deepEqual([isOpen(), values], [true, []]);
  act(() => row("Approved").click());
  assert.deepEqual([isOpen(), values, words(), tag().dataset.status], [false, ["yes"], "Approved", "success"]);
  assert.equal(new FormData(page.querySelector("form")!).get("state"), "yes");
});

test("the keys work as in every Select", () => {
  show(<TagSelect label="Status" options={STATES} defaultValue="new" />);
  press("Enter");
  press("ArrowDown");
  press("Enter");
  assert.deepEqual([isOpen(), words()], [false, "Approved"]);
});

test("while it saves, it keeps the focus, does not open, and says so", () => {
  const at = (loading: boolean) => <TagSelect label="Status" options={STATES} value="yes" loading={loading} loadingLabel="Saving" />;
  show(at(false));
  const said = () => page.querySelector("[role=status]")?.textContent;
  assert.equal(said(), "");
  show(at(true));
  act(() => button().click());
  assert.deepEqual([isOpen(), button().disabled, button().getAttribute("aria-disabled"), words(), said()], [false, false, "true", "Saving", "Saving"]);
  show(at(false));
  assert.deepEqual([words(), said()], ["Approved", "Approved"]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("tag-select.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/press.css") + read("../shared/turn.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
