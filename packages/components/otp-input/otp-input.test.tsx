// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { clean, onPlace } from "./code.ts";
import { OtpInput } from "./otp-input.tsx";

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
const input = () => page.querySelector("input") as HTMLInputElement;
const shown = () => [...page.querySelectorAll(".otp-cell")].map((cell) => cell.textContent || "_").join("");
const at = () => [input().selectionStart, input().selectionEnd];
const setText = (text: string, caret: number) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input(), text);
  input().setSelectionRange(caret, caret);
  input().dispatchEvent(new Event("input", { bubbles: true }));
};
/** As the browser does it: what is selected is replaced. */
const type = (text: string) => { for (const sign of text) act(() => {
  const { value, selectionStart: from, selectionEnd: to } = input();
  setText(value.slice(0, from ?? 0) + sign + value.slice(to ?? 0), (from ?? 0) + 1);
}); };
const key = (name: string) => act(() => { input().dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true })); });
const paste = (text: string) => act(() => {
  input().dispatchEvent(Object.assign(new Event("paste", { bubbles: true, cancelable: true }), { clipboardData: { getData: () => text } }));
});

test("only what belongs in a code stays", () => {
  assert.deepEqual([clean(" 123-456 ", "digits"), clean("a1b2", "digits"), clean("k7-m2", "letters-and-digits"), clean("١٢٣۴۵", "digits")], ["123456", "12", "K7M2", "12345"]);
  assert.deepEqual([onPlace(1, 1, 3, 6), onPlace(3, 3, 3, 6), onPlace(6, 6, 6, 6), onPlace(0, 3, 3, 6)], [[1, 2], [3, 3], [5, 6], [0, 3]]);
});

test("it is one field, with a name, that the phone can fill", () => {
  show(<OtpInput label="Code" hint="We sent 6 digits" name="code" required />);
  assert.equal(page.querySelectorAll("input").length, 1);
  assert.deepEqual([page.querySelector("label")?.control, input().autocomplete, input().inputMode], [input(), "one-time-code", "numeric"]);
  assert.equal(document.getElementById(input().getAttribute("aria-describedby") ?? "")?.textContent, "We sent 6 digits");
  assert.equal(page.querySelector(".otp-cells")?.getAttribute("aria-hidden"), "true");
  assert.equal(input().checkValidity(), false);
});

test("typing fills the places, and the last one tells the form once", () => {
  const values: string[] = [];
  const whole: string[] = [];
  show(<OtpInput label="Code" length={4} onValueChange={(value) => values.push(value)} onComplete={(value) => whole.push(value)} />);
  act(() => input().focus());
  type("12x34");
  assert.deepEqual([shown(), values, whole], ["1234", ["1", "12", "123", "1234"], ["1234"]]);
  assert.deepEqual(at(), [3, 4], "the last place, so the next key replaces it");
});

test("the arrows go to a place, and a key replaces what is there", () => {
  show(<OtpInput label="Code" defaultValue="1234" />);
  act(() => input().focus());
  assert.deepEqual(at(), [4, 4]);
  key("ArrowLeft");
  key("ArrowLeft");
  assert.deepEqual(at(), [2, 3]);
  type("9");
  assert.deepEqual([shown(), at()], ["1294__", [3, 4]]);
  key("Home");
  assert.deepEqual(at(), [0, 1]);
  key("End");
  key("ArrowRight");
  assert.deepEqual(at(), [4, 4], "never past the first open place");
  assert.equal(page.querySelectorAll("[data-on]").length, 1);
  act(() => { input().select(); document.dispatchEvent(new Event("selectionchange")); });
  assert.equal(page.querySelectorAll("[data-selected]").length, 4, "Select all shows what a key would replace");
});

test("a pasted code replaces all, a part goes in where people are", () => {
  const whole: string[] = [];
  show(<OtpInput label="Code" group={3} defaultValue="99" onComplete={(value) => whole.push(value)} />);
  act(() => input().focus());
  paste("no code");
  assert.equal(shown(), "99____");
  paste("Your code is 123 456");
  assert.deepEqual([shown(), whole, page.querySelectorAll("[data-arrives]").length], ["123456", ["123456"], 6]);
  key("Home");
  paste("78");
  assert.equal(shown(), "782345", "a part replaces one place and moves the rest");
  assert.equal(page.querySelectorAll(".otp-line").length, 1);
});

test("a result has words, and only an error marks the places", () => {
  show(<OtpInput label="Code" status="danger" statusLabel="This code is not right" />);
  assert.deepEqual([input().getAttribute("aria-invalid"), page.querySelector("[role=alert]")?.textContent], ["true", "This code is not right"]);
  assert.ok(page.querySelector(".otp-row[data-status=danger]"));
  const below = document.getElementById(input().getAttribute("aria-describedby") ?? "");
  assert.deepEqual([below?.className.includes("status-tag"), below?.dataset.status, below?.textContent], [true, "danger", "This code is not right"]);
  show(<OtpInput label="Code" status="success" statusLabel="The code is right" />);
  assert.equal(page.querySelector(".otp-row[data-status]"), null);
  assert.equal(page.querySelector(".visually-hidden[role=status]")?.textContent, "The code is right");
});

test("a full code runs together, and a wrong one comes back to be changed", async () => {
  const phase = () => page.querySelector<HTMLElement>(".otp-row")?.dataset.phase;
  const settle = async () => { for (let step = 0; step < 4; step += 1) await act(() => new Promise((done) => { setTimeout(done, 10); })); };
  show(<OtpInput label="Code" defaultValue="123456" />);
  assert.equal(phase(), "apart");
  show(<OtpInput label="Code" defaultValue="123456" loading loadingLabel="Checking the code" />);
  assert.equal(phase(), "gathering");
  await settle();
  assert.equal(phase(), "together");
  assert.equal(page.querySelector(".otp-tag")?.textContent, "Checking the code");
  assert.equal(page.querySelector<HTMLElement>(".otp-tag")?.dataset.status, "neutral");
  assert.equal(page.querySelector(".text-input-message[data-open]") === null, true, "the words are not there twice");
  assert.equal(page.querySelector(".visually-hidden[role=status]")?.textContent, "Checking the code", "but a screen reader hears them");
  show(<OtpInput label="Code" defaultValue="123456" status="danger" statusLabel="This code is not right" />);
  assert.deepEqual([phase(), page.querySelector("[role=alert]")?.textContent], ["together", "This code is not right"], "a screen reader does not wait");
  assert.equal(page.querySelector<HTMLElement>(".otp-tag")?.dataset.status, "danger", "the same tag changes");
  await settle();
  assert.deepEqual([phase(), shown().slice(0, 6), input().value], ["apart", "123456", "123456"]);
  assert.ok(page.querySelector("[data-shakes]"));
  show(<OtpInput label="Code" defaultValue="123456" status="success" statusLabel="The code is right" />);
  await settle();
  assert.equal(phase(), "together");
  act(() => input().focus());
  type("7");
  show(<OtpInput label="Code" defaultValue="123456" />);
  await settle();
  assert.equal(phase(), "apart", "a change opens it again");
});

test("what people put in rises and its box dips, and the cursor glides only while they type", () => {
  const boxes = (name: string) => [...page.querySelectorAll(".otp-cell")].map((cell) => (cell.matches(name) || cell.querySelector(name) ? "x" : "_")).join("");
  const caret = () => page.querySelector<HTMLElement>(".otp-caret");
  show(<OtpInput label="Code" defaultValue="12" />);
  assert.equal(boxes("[data-arrives]"), "______", "nothing moves when the page opens");
  act(() => input().focus());
  assert.deepEqual([caret()?.dataset.shown, caret()?.dataset.glides], ["true", undefined]);
  type("3");
  assert.deepEqual([boxes("[data-arrives]"), boxes("[data-dips]"), caret()?.dataset.glides], ["__x___", "__x___", "on"]);
  act(() => setText("1", 1));
  assert.equal(caret()?.dataset.glides, "back");
  act(() => setText("23", 2));
  assert.equal(shown(), "23____");
  key("ArrowLeft");
  assert.deepEqual([caret()?.dataset.glides, caret()?.dataset.shown], [undefined, undefined], "a full box has a ring and no cursor");
});

test("a wrong code shakes only when it comes back, never on a page that opens with it", () => {
  show(<OtpInput label="Code" defaultValue="123456" status="danger" statusLabel="Wrong code" />);
  assert.equal(page.querySelector("[data-shakes]"), null);
});

test("a reset empties it, and a value from outside is shown", () => {
  show(<form><OtpInput label="Code" /></form>);
  act(() => input().focus());
  type("12");
  act(() => { page.querySelector("form")?.reset(); });
  assert.equal(shown(), "______");
  show(<OtpInput label="Code" value="4711" />);
  assert.equal(shown(), "4711__");
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");
  const css = read("otp-input.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "elevation", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    if (/^--otp-(x|y|small|tag-width|tag-height|down-x|down-y|turn|caret-x|caret-y)$/.test(name ?? "")) continue; // measured in gather.tsx and caret.tsx
    assert.ok(name && (css + tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|di|bl|z)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb|\d(px|rem|ms)\b/i);
});
