// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { StatusTag } from "./status-tag.tsx";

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
const tag = () => page.querySelector<HTMLElement>(".status-tag")!;
const mark = () => page.querySelector<HTMLElement>(".status-tag-content:not([data-off]) .loader-mark");
/** What a screen reader reads. */
const words = () => {
  const copy = tag().cloneNode(true) as HTMLElement;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return copy.textContent;
};

test("a tag is neutral, has no sign, and says nothing by itself", () => {
  show(<StatusTag>Draft</StatusTag>);
  assert.deepEqual([tag().dataset.status, mark(), tag().getAttribute("role"), words()], ["neutral", null, null, "Draft"]);
});

test("the text and the sign follow the size", () => {
  const looks = (["small", "medium", "large"] as const).map((size) => {
    show(<StatusTag size={size} status="success">Paid</StatusTag>);
    return [tag().dataset.size, tag().classList.contains("font-body"), mark()?.classList.contains("icon-small")];
  });
  assert.deepEqual(looks, [["small", false, true], ["medium", false, true], ["large", true, false]]);
});

test("the turning circle itself becomes the sign of the result", () => {
  show(<StatusTag loading>Checking payment</StatusTag>);
  const ring = mark();
  assert.ok(ring && ring.dataset.status === undefined);
  for (const status of ["success", "danger"] as const) {
    show(<StatusTag loading>Checking payment</StatusTag>);
    show(<StatusTag loading={false} status={status}>Done</StatusTag>);
    assert.equal(mark(), ring);
    assert.deepEqual([ring.dataset.status, tag().dataset.status, words()], [status, status, "Done"]);
  }
});

test("a sign that cannot become the next one fades out, and is not read any more", () => {
  show(<StatusTag status="success">Paid</StatusTag>);
  const tick = mark();
  show(<StatusTag status="danger">Refund failed</StatusTag>);
  assert.notEqual(mark(), tick);
  assert.ok(tick?.closest("[data-off][aria-hidden=true]"));
  show(<StatusTag>Closed</StatusTag>);
  assert.deepEqual([mark(), words(), page.querySelectorAll(".status-tag-content").length], [null, "Closed", 2]);
});

test("only a tag that can load tells screen readers about its changes", () => {
  show(<StatusTag loading={false}>Unpaid</StatusTag>);
  assert.equal(tag().getAttribute("role"), "status");
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("status-tag.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/status.css") + read("../shared/tag-shape.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--status-tag-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
