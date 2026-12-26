// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, createRef, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { ToggleSwitch } from "./toggle-switch.tsx";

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
const input = () => find<HTMLInputElement>("input");
const state = () => find(".toggle-switch-state .flow-word:not([data-off])").textContent;
const words = (attribute: string) =>
  (input().getAttribute(attribute) ?? "").split(" ").filter(Boolean).map((id) => document.getElementById(id)?.textContent);

test("it is a switch, named by its label only, and says its state in words that are not read twice", () => {
  show(<ToggleSwitch label="Email reminders" hint="Once a month" />);
  assert.equal(input().getAttribute("role"), "switch");
  assert.deepEqual([words("aria-labelledby"), words("aria-describedby")], [["Email reminders"], ["Once a month"]]);
  assert.equal(state(), "Off");
  assert.equal(find(".toggle-switch-state").getAttribute("aria-hidden"), "true");
});

test("a press anywhere in the row turns it, and gives the new state", () => {
  const got: boolean[] = [];
  const ref = createRef<HTMLInputElement>();
  show(<ToggleSwitch ref={ref} label="News" hint="Once a month" onLabel="Show" offLabel="Hide" onChange={(on) => got.push(on)} />);
  assert.equal(ref.current, input());
  act(() => find(".field-hint").click());
  assert.deepEqual([state(), input().checked], ["Show", true]);
  act(() => input().click());
  assert.deepEqual([state(), got], ["Hide", [true, false]]);
});

test("one that you keep yourself only turns when you say so", () => {
  show(<ToggleSwitch label="News" checked={false} />);
  act(() => input().click());
  assert.deepEqual([state(), input().checked], ["Off", false]);
});

test("while saving, presses do nothing, the focus stays, and it is announced", () => {
  let presses = 0;
  const element = (loading: boolean) => <ToggleSwitch label="News" checked loading={loading} loadingLabel="Saving" onChange={() => presses++} />;
  show(element(false));
  const region = find("[role=status]");
  input().focus();
  show(element(true));
  act(() => input().click());
  assert.deepEqual([presses, input().checked, document.activeElement === input(), input().disabled], [0, true, true, false]);
  assert.deepEqual([state(), region.textContent, input().getAttribute("aria-disabled")], ["Saving", "Saving", "true"]);
  show(element(false));
  assert.deepEqual([state(), region.textContent], ["On", ""]);
});

test("a result has words. Danger is an alert, and it waits until the work is done.", () => {
  const element = (loading: boolean) => <ToggleSwitch label="News" loading={loading} loadingLabel="Saving" status="danger" statusLabel="Not saved. Try again." />;
  show(element(true));
  assert.equal(find("[role=alert]").textContent, "");
  show(element(false));
  assert.equal(find("[role=alert]").textContent, "Not saved. Try again.");
  assert.deepEqual([words("aria-describedby"), input().getAttribute("aria-invalid")], [["Not saved. Try again."], "true"]);
});

test("the reset button of a form brings back the first state", async () => {
  show(<form><ToggleSwitch label="News" name="news" defaultChecked /></form>);
  const form = find<HTMLFormElement>("form");
  act(() => input().click());
  assert.equal(new FormData(form).has("news"), false);
  await act(async () => form.reset());
  assert.deepEqual([state(), input().checked], ["On", true]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("toggle-switch.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--toggle-switch-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
