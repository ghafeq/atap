// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, createRef, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test, vi } from "vitest";
import { countWords, lengthOf } from "./count.tsx";
import { TextArea } from "./text-area.tsx";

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
  vi.useRealTimers();
});
const show = (element: ReactElement) => act(() => root.render(element));
const area = () => page.querySelector("textarea") as HTMLTextAreaElement;
const copy = () => page.querySelector(".text-area-copy")?.textContent;
const count = () => page.querySelector(".text-area-count")?.textContent;
const type = (text: string) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(area(), text);
  area().dispatchEvent(new Event("input", { bubbles: true }));
});

test("it has a name, a hint and at least three lines", () => {
  const ref = createRef<HTMLTextAreaElement>();
  show(<TextArea ref={ref} label="Notes" hint="Only we see them" name="notes" required />);
  assert.ok(page.querySelector("label")?.control === area() && ref.current === area());
  assert.deepEqual([area().rows, area().name, area().required], [3, "notes", true]);
  assert.equal(document.getElementById(area().getAttribute("aria-describedby") ?? "")?.textContent, "Only we see them");
});

test("the unseen copy follows the text, so the field grows", () => {
  show(<TextArea label="Notes" defaultValue="One" />);
  assert.equal(copy(), "One\u200b");
  type("One\nTwo\n");
  assert.equal(copy(), "One\nTwo\n\u200b", "an empty last line counts");
  show(<TextArea label="Notes" resize="drag" />);
  assert.equal(copy(), undefined);
});

test("a parent can hold the text", () => {
  const values: string[] = [];
  show(<TextArea label="Notes" value="Fixed" limit={10} onChange={(event) => values.push(event.target.value)} />);
  type("Other");
  assert.deepEqual([values, area().value, count()], [["Other"], "Fixed", "5 characters left"]);
});

test("too many characters are kept, and the field says by how many", () => {
  show(<TextArea label="Notes" limit={5} />);
  assert.deepEqual([count(), area().getAttribute("aria-invalid"), area().checkValidity()], ["5 characters left", null, true]);
  type("Hello you");
  assert.deepEqual([area().value, count(), area().getAttribute("aria-invalid"), area().checkValidity()], ["Hello you", "4 characters too many", "true", false]);
  assert.ok(page.querySelector(".text-input-box[data-status=danger]") && page.querySelector(".text-area-count svg"));
  type("Hell");
  assert.deepEqual([count(), area().getAttribute("aria-invalid"), area().checkValidity()], ["1 character left", null, true]);
});

test("the count is said after a pause, and only when it matters", () => {
  vi.useFakeTimers();
  show(<TextArea label="Notes" limit={10} />);
  const said = () => [...page.querySelectorAll(".visually-hidden[role=status]")].map((part) => part.textContent).join("");
  type("Hello");
  act(() => { vi.advanceTimersByTime(1500); });
  assert.equal(said(), "");
  type("Hello you");
  assert.equal(said(), "");
  act(() => { vi.advanceTimersByTime(1500); });
  assert.equal(said(), "1 character left");
});

test("characters are counted as people do, and the words can be yours", () => {
  assert.deepEqual([lengthOf("a👍\n"), countWords(0), countWords(-1)], [3, "0 characters left", "1 character too many"]);
  show(<TextArea label="Notizen" limit={3} limitLabel={(left) => `Noch ${left}`} />);
  assert.equal(count(), "Noch 3");
});

test("emptying the form empties the count too", async () => {
  show(<form><TextArea label="Notes" limit={5} /></form>);
  type("Hello");
  await act(async () => { page.querySelector("form")?.reset(); await new Promise((done) => setTimeout(done, 5)); });
  assert.deepEqual([count(), copy()], ["5 characters left", "\u200b"]);
});

test("a result is announced, and its sign has a place from the start", () => {
  show(<TextArea label="Notes" status={undefined} statusLabel={undefined} />);
  assert.ok(area().hasAttribute("data-checked"));
  show(<TextArea label="Notes" status="danger" statusLabel="Write something first" />);
  assert.equal(page.querySelector("[role=alert]")?.textContent, "Write something first");
  assert.equal(area().getAttribute("aria-invalid"), "true");
});

test("the styles use only our tokens", () => {
  const css = readFileSync(resolve(import.meta.dirname, "text-area.css"), "utf8");
  assert.doesNotMatch(css.replace("0px", ""), /#[\da-f]{3,8}\b|rgb|\d(px|rem|ms)\b/i);
  const tokens = ["color", "spacing", "sizing", "shape", "border", "motion", "typography", "icon", "elevation"]
    .map((name) => readFileSync(resolve(import.meta.dirname, `../../${name}/tokens.css`), "utf8")).join("");
  for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) {
    assert.ok(tokens.includes(`${name}:`) || css.includes(`${name}:`) || /^--text-area-(max-)?rows$/.test(name ?? ""), name);
  }
});
