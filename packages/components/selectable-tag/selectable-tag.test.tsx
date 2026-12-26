// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { SelectableTag } from "./selectable-tag.tsx";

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
const input = () => page.querySelector("input")!;
const press = () => act(() => page.querySelector<HTMLElement>(".selectable-tag-words")!.click());

test("it is a checkbox with the words as its name, and a press on the words turns it on and off", () => {
  show(<SelectableTag>Travel</SelectableTag>);
  assert.deepEqual([input().type, input().labels?.[0]?.textContent, input().checked], ["checkbox", "Travel", false]);
  press();
  assert.equal(input().checked, true);
  press();
  assert.equal(input().checked, false);
});

test("it is sent with its form, and `checked` stays with the product", () => {
  show(<form><SelectableTag name="topic" value="travel" defaultChecked>Travel</SelectableTag></form>);
  assert.equal(new FormData(page.querySelector("form")!).get("topic"), "travel");
  const changes: boolean[] = [];
  show(<SelectableTag key="own" checked={false} onChange={(event) => changes.push(event.target.checked)}>Travel</SelectableTag>);
  press();
  assert.deepEqual([changes, input().checked], [[true], false]);
});

test("a disabled one does not react", () => {
  show(<SelectableTag disabled>Travel</SelectableTag>);
  press();
  assert.equal(input().checked, false);
});

test("what people press is as high as a medium control in every size", () => {
  const css = read("selectable-tag.css");
  assert.equal(css.match(/min-height: var\(--size-control-medium\)/g)?.length, 1);
  assert.doesNotMatch(css.slice(css.indexOf('[data-size="small"]'), css.indexOf("/* It is there")), /min-height/);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("selectable-tag.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../../icon/styles.css") + read("../shared/tag-shape.css") + read("../shared/press.css") + read("../shared/fold.css") + read("../shared/draw.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--selectable-tag-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
