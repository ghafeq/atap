// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Accordion, type AccordionItem } from "./accordion.tsx";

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

const ITEMS: AccordionItem[] = [
  { value: "cover", title: "What is covered?", content: "Fire and water." },
  { value: "pay", title: "When do I get my money?", icon: "calendar", content: <input aria-label="Date" /> },
  { value: "help", title: "Help", parts: [{ value: "call", title: "Call us", content: "Every day." }, { value: "write", title: "Write to us", content: "By email." }] },
];
const show = (element: ReactElement) => act(() => root.render(element));
const titles = () => [...page.querySelectorAll<HTMLButtonElement>("button")];
const press = (words: string) => act(() => titles().find((title) => title.textContent === words)!.click());
const open = () => titles().filter((title) => title.getAttribute("aria-expanded") === "true").map((title) => title.textContent).join();

test("everything is closed at first, and more than one part can be open", () => {
  show(<Accordion items={ITEMS} />);
  assert.equal(open(), "");
  press("What is covered?");
  press("When do I get my money?");
  assert.equal(open(), "What is covered?,When do I get my money?");
  press("What is covered?");
  assert.equal(open(), "When do I get my money?");
});

test("with `single`, opening one closes the others next to it, but not the part around it", () => {
  show(<Accordion single items={ITEMS} defaultValue={["cover"]} />);
  press("Help");
  assert.equal(open(), "Help");
  press("Call us");
  press("Write to us");
  assert.equal(open(), "Help,Write to us");
  press("Help");
  assert.equal(open(), "Write to us", "it is remembered for the next time");
});

test("every title is a button in a heading, and names what it opens", () => {
  show(<Accordion items={ITEMS} headingLevel={2} />);
  assert.deepEqual(titles().map((title) => title.parentElement?.tagName), ["H2", "H2", "H2", "H3", "H3"]);
  for (const title of titles()) assert.ok(document.getElementById(title.getAttribute("aria-controls")!), title.textContent!);
  assert.equal(new Set([...page.querySelectorAll("[id]")].map((part) => part.id)).size, page.querySelectorAll("[id]").length);
});

test("what people typed stays when a part closes", () => {
  show(<Accordion items={ITEMS} defaultValue={["pay"]} />);
  page.querySelector("input")!.value = "12 March";
  press("When do I get my money?");
  press("When do I get my money?");
  assert.equal(page.querySelector("input")!.value, "12 March");
});

test("the product can decide what is open", () => {
  let asked: string[] = [];
  show(<Accordion items={ITEMS} value={["cover"]} onValueChange={(next) => { asked = next; }} />);
  press("Help");
  assert.deepEqual([asked, open()], [["cover", "help"], "What is covered?"]);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("accordion.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--(?!accordion-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
