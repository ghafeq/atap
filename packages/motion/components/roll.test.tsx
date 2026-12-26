// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { Roll, type RollProps } from "./roll.tsx";

const read = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("roll.css");
const tokens = read("../tokens.css");

let host: HTMLDivElement;
let root: Root | undefined;
let finishFade: () => void;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  // jsdom runs no transitions, so each fade ends when the test says so.
  const finished = new Promise<void>((done) => { finishFade = done; });
  Element.prototype.getAnimations = () => [{ finished } as unknown as Animation];
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
  Reflect.deleteProperty(Element.prototype, "getAnimations");
});

async function render(props: RollProps) {
  root ??= createRoot(host);
  await act(async () => root?.render(<StrictMode><Roll {...props} /></StrictMode>));
}
const texts = (selector: string) => [...host.querySelectorAll(selector)].map((e) => e.textContent);
const digits = (value: string, more?: Partial<Extract<RollProps, { variant: "digits" }>>): RollProps =>
  ({ variant: "digits", value, direction: "up", ...more });
const item = (key: string, direction: "up" | "down" = "up"): RollProps =>
  ({ variant: "item", itemKey: key, direction, children: <b>{key}</b> });

test("does not animate the first value", async () => {
  await render(digits("$25"));
  assert.equal(host.querySelectorAll("[data-entered], [data-leaving]").length, 0);
});

test("rolls only the characters that changed", async () => {
  await render(digits("125"));
  const one = host.querySelector(".motion-roll-char");
  await render(digits("130"));
  assert.equal(host.querySelector(".motion-roll-char"), one);
  assert.deepEqual(texts("[data-leaving]"), ["2", "5"]);
  assert.deepEqual(texts("[data-entered]"), ["3", "0"]);
});

test("keeps an old character until its fade ends, then removes it", async () => {
  await render(digits("1"));
  await render(digits("2"));
  assert.deepEqual(texts(".motion-roll-char"), ["1", "2"]);
  await act(async () => finishFade());
  assert.deepEqual(texts(".motion-roll-char"), ["2"]);
});

test("removes a place that is gone after its fade", async () => {
  await render(digits("25", { align: "start" }));
  await render(digits("2", { align: "start", direction: "down" }));
  assert.equal(host.querySelectorAll("[data-place]").length, 2);
  await act(async () => finishFade());
  assert.equal(host.querySelectorAll("[data-place]").length, 1);
});

test("gives screen readers one plain copy, which changes at once", async () => {
  await render(digits("19"));
  await render(digits("20"));
  assert.equal(host.querySelector(".motion-roll-text")?.textContent, "20");
  assert.equal(host.querySelector(".motion-roll-chars")?.getAttribute("aria-hidden"), "true");
});

test("passes on the direction", async () => {
  await render(digits("5"));
  await render(digits("4", { direction: "down" }));
  assert.ok(host.querySelector('[data-entered="down"]'));
  assert.ok(host.querySelector('[data-leaving="down"]'));
});

test("with no transition the value just changes", async () => {
  await render(digits("5"));
  await render(digits("6", { transition: "none" }));
  assert.deepEqual(texts(".motion-roll-char"), ["6"]);
});

test("an item keeps showing its old content while it leaves", async () => {
  await render(item("br"));
  const old = host.querySelector("b");
  await render(item("mx"));
  assert.deepEqual(texts(".motion-roll-item"), ["br", "mx"]);
  assert.equal(host.querySelector("[data-leaving] b"), old);
  assert.ok(host.querySelector("[data-leaving]")?.hasAttribute("inert"));
  await act(async () => finishFade());
  assert.deepEqual(texts(".motion-roll-item"), ["mx"]);
});

test("new content for the same item does not roll", async () => {
  await render(item("br"));
  await render({ variant: "item", itemKey: "br", direction: "up", children: <b>new</b> });
  assert.deepEqual(texts(".motion-roll-item"), ["new"]);
});

test("an item that comes back is the same element", async () => {
  await render(item("br"));
  const first = host.querySelector(".motion-roll-item");
  await render(item("mx"));
  // Moving an element in the page would restart its transition.
  let moved = 0;
  const moves = new MutationObserver((records) => { moved += records.length; });
  moves.observe(host, { childList: true, subtree: true });
  await render(item("br", "down"));
  assert.equal(moved + moves.takeRecords().length, 0);
  moves.disconnect();
  assert.equal(host.querySelector(".motion-roll-item:not([data-leaving])"), first);
  assert.equal(host.querySelector("[data-leaving]")?.getAttribute("data-leaving"), "down");
});

test("does nothing after unmount while a fade is still running", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  await render(digits("1"));
  await render(digits("2"));
  await act(async () => root?.unmount());
  root = undefined;
  await act(async () => finishFade());
  assert.equal(error.mock.calls.length, 0);
});

test("renders on the server and hydrates in Strict Mode with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = <StrictMode><Roll {...digits("$1,250")} /><Roll {...item("br")} /></StrictMode>;
  host.innerHTML = renderToString(app);
  await act(async () => { root = hydrateRoot(host, app); });
  assert.equal(host.querySelector(".motion-roll-text")?.textContent, "$1,250");
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS takes every time, curve, distance and blur from the tokens", () => {
  const plain = css.replace(/var\(--[\w-]+\)/g, "");
  assert.doesNotMatch(plain, /cubic-bezier|\bease|\blinear|\d+m?s\b|:dir\(/);
  for (const [, value] of css.matchAll(/(?:translate|filter):\s*([^;]+);/g)) {
    assert.doesNotMatch(value ?? "", /\d(px|rem|em)/);
  }
  const used = new Set(css.match(/--motion-[\w-]+/g));
  for (const name of used) assert.ok(tokens.includes(`${name}:`), `${name} is missing`);
});

test("the CSS moves only opacity, translate and filter", () => {
  const lists = [...css.matchAll(/transition-property:\s*([^;]+);/g)].map((m) => m[1]);
  assert.deepEqual(new Set(lists), new Set(["opacity, translate, filter"]));
  const short = [...css.matchAll(/transition:\s*([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual(new Set(short), new Set(["translate", "none"]));
});

test("an item answers a tap at once: the enter curve, in and out, at the move duration", () => {
  assert.doesNotMatch(css, /--motion-ease-move/);
  const all = css.slice(0, css.indexOf("@media (prefers-reduced-motion"));
  const item = [...all.matchAll(/\.motion-roll-item[^{]*\{([^}]*)\}/g)].map((m) => m[1]).join("");
  // One duration and one curve for both parts, or they would not travel together.
  assert.deepEqual(item.match(/transition-(?:duration|timing-function): [^;]+/g), [
    "transition-duration: var(--motion-duration-move)",
    "transition-timing-function: var(--motion-ease-enter)",
  ]);
});

test("the in-app reduced-motion setting does the same as the system setting", () => {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  const end = css.indexOf('[data-reduced-motion="true"]');
  assert.ok(start > 0 && end > start);
  const rules = (text: string) =>
    [...text.matchAll(/(\.motion-roll-[\w-]+) \{([^}]*)\}/g)].map((m) => [
      m[1],
      m[2]?.replace(/\s+/g, " "),
    ]);
  assert.equal(rules(css.slice(end)).length, 2);
  assert.deepEqual(rules(css.slice(end)), rules(css.slice(start, end)));
});

/* `none` midway. jsdom runs no transitions, so `finishFade` says when the parts are at rest. */

test("digits: the old value turns back midway with none, on the same elements", async () => {
  await render(digits("125"));
  const old = [...host.querySelectorAll(".motion-roll-char")];
  await render(digits("130"));
  await render(digits("125", { direction: "down", transition: "none" }));
  assert.deepEqual(texts(".motion-roll-char:not([data-leaving])"), ["1", "2", "5"]);
  // One by one: printing whole elements when this fails takes all the memory.
  const now = [...host.querySelectorAll(".motion-roll-char:not([data-leaving])")];
  assert.ok(now.every((part, i) => part === old[i]));
  assert.deepEqual(texts("[data-leaving]"), ["3", "0"]);
  assert.equal(host.querySelector<HTMLElement>(".motion-roll")?.dataset.rollTransition, "roll");
});

test("digits: a digit that only arrived leaves again midway with none", async () => {
  await render(digits("2", { align: "start" }));
  await render(digits("25", { align: "start" }));
  await render(digits("2", { align: "start", direction: "down", transition: "none" }));
  assert.deepEqual(texts("[data-leaving]"), ["5"]);
});

test("digits: at rest, the old value comes back at once with none", async () => {
  await render(digits("125"));
  await render(digits("130"));
  await act(async () => finishFade());
  await render(digits("125", { direction: "down", transition: "none" }));
  assert.deepEqual(texts(".motion-roll-char"), ["1", "2", "5"]);
  assert.equal(host.querySelector<HTMLElement>(".motion-roll")?.dataset.rollTransition, "none");
});

test("a new value midway with none is there at once: keys have no motion", async () => {
  await render(digits("1"));
  await render(digits("2"));
  await render(digits("3", { transition: "none" }));
  assert.deepEqual(texts(".motion-roll-char"), ["3"]);
  assert.equal(host.querySelector<HTMLElement>(".motion-roll")?.dataset.rollTransition, "none");
});

test("item: the old item turns back midway with none, and is instant at rest", async () => {
  await render(item("br"));
  const old = host.querySelector(".motion-roll-item");
  await render(item("mx"));
  await render({ ...item("br", "down"), transition: "none" });
  assert.ok(host.querySelector(".motion-roll-item:not([data-leaving])") === old);
  assert.deepEqual(texts("[data-leaving]"), ["mx"]);
  assert.equal(host.querySelector<HTMLElement>(".motion-roll-window")?.dataset.rollTransition, "roll");
  await act(async () => finishFade());
  await render({ ...item("mx"), transition: "none" });
  assert.deepEqual(texts(".motion-roll-item"), ["mx"]);
  assert.equal(host.querySelector<HTMLElement>(".motion-roll-window")?.dataset.rollTransition, "none");
});

test("only passing none, with the same value, stops nothing", async () => {
  await render(digits("1"));
  await render(digits("2"));
  await render(digits("2", { transition: "none" }));
  assert.equal(host.querySelector<HTMLElement>(".motion-roll")?.dataset.rollTransition, "roll");
  assert.deepEqual(texts("[data-leaving]"), ["1"]);
});
