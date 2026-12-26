// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test, vi } from "vitest";
import { IconButton } from "../button/icon-button.tsx";
import { place } from "./place.ts";
import { Tooltip } from "./tooltip.tsx";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let page: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.useFakeTimers();
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  vi.useRealTimers();
});
const show = (element: ReactElement) => act(() => root.render(element));
const buttons = () => [...page.querySelectorAll("button")];
const open = () => [...page.querySelectorAll(".tooltip[data-open]")].map((box) => box.querySelector(".tooltip-words > span")?.textContent);
const point = (type: "pointerover" | "pointerout" | "pointerdown", target: Element | undefined, pointerType = "mouse") =>
  act(() => {
    assert.ok(target);
    const event = new MouseEvent(type, { bubbles: true, relatedTarget: type === "pointerdown" ? null : document.body });
    Object.defineProperty(event, "pointerType", { value: pointerType });
    target.dispatchEvent(event);
  });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const two = (
  <>
    <Tooltip text="Copies the link"><button type="button">Copy</button></Tooltip>
    <Tooltip text="Opens the print window"><button type="button">Print</button></Tooltip>
  </>
);

test("it describes its button, and keeps what the button already had", () => {
  show(<Tooltip text="Copies the link" shortcut="⌘C"><button type="button" aria-describedby="own">Copy</button></Tooltip>);
  const [own, id] = buttons()[0]?.getAttribute("aria-describedby")?.split(" ") ?? [];
  assert.equal(own, "own");
  assert.equal(document.getElementById(id ?? "")?.textContent, "Copies the link");
  assert.equal(page.querySelector("kbd")?.getAttribute("aria-hidden"), "true");
});

test("an icon button brings its own, and only the outer one shows", () => {
  show(<IconButton icon="search" aria-label="Search" />);
  act(() => buttons()[0]?.focus());
  assert.deepEqual(open(), ["Search"]);
  show(<Tooltip text="Finds a policy"><IconButton icon="search" aria-label="Search" /></Tooltip>);
  assert.equal(page.querySelectorAll(".tooltip").length, 1);
  assert.equal(page.querySelector(".tooltip")?.textContent, "Finds a policy");
  assert.equal(buttons()[0]?.hasAttribute("aria-describedby"), true);
});

test("the name of an icon button is not read twice", () => {
  show(<Tooltip text="Search"><IconButton icon="search" aria-label="Search" /></Tooltip>);
  assert.equal(buttons()[0]?.hasAttribute("aria-describedby"), false);
  assert.equal(page.querySelector(".tooltip")?.getAttribute("aria-hidden"), "true");
});

test("the pointer has to rest first. The next one is there at once, and only one is open.", () => {
  show(two);
  const [copy, print] = buttons();
  point("pointerover", copy);
  wait(200);
  assert.deepEqual(open(), []);
  wait(150);
  assert.deepEqual(open(), ["Copies the link"]);
  point("pointerout", copy);
  point("pointerover", print);
  assert.deepEqual(open(), ["Opens the print window"]);
  point("pointerout", print);
  wait(100);
  assert.equal(open().length, 1, "time to reach the tooltip itself");
  wait(100);
  assert.deepEqual(open(), []);
});

test("a finger does not open it, and a press closes it", () => {
  show(two);
  point("pointerover", buttons()[0], "touch");
  wait(1000);
  assert.deepEqual(open(), []);
  point("pointerover", buttons()[0]);
  wait(400);
  assert.equal(open().length, 1);
  point("pointerdown", buttons()[0]);
  assert.deepEqual(open(), []);
});

test("Tab opens it at once. Escape closes only the tooltip, and the focus stays.", () => {
  show(two);
  let heard = 0;
  const hear = () => heard++;
  window.addEventListener("keydown", hear);
  act(() => buttons()[0]?.focus());
  assert.deepEqual(open(), ["Copies the link"]);
  const escape = () => new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  const first = escape();
  act(() => void document.activeElement?.dispatchEvent(first));
  assert.deepEqual([open(), first.defaultPrevented, heard], [[], true, 0]);
  assert.equal(document.activeElement, buttons()[0]);
  act(() => void document.activeElement?.dispatchEvent(escape()));
  assert.equal(heard, 1, "the second Escape is for the dialog around it");
  window.removeEventListener("keydown", hear);
});

test("it takes the other side without room, and stays inside the window", () => {
  const view = { width: 300, height: 400 };
  const box = { width: 100, height: 30 };
  const at = (left: number, top: number, side: "top" | "bottom" | "start" | "end", rtl = false) => {
    const { edge, ...rest } = place({ left, top, width: 40, height: 40 }, box, side, 8, rtl, view);
    return [edge, rest.left, rest.top];
  };
  assert.deepEqual(at(130, 200, "top"), ["top", 100, 162]);
  assert.deepEqual(at(130, 10, "top"), ["bottom", 100, 58]);
  assert.deepEqual(at(0, 200, "top"), ["top", 8, 162]);
  assert.deepEqual(at(0, 200, "start"), ["right", 48, 205]);
  assert.deepEqual(at(0, 200, "start", true), ["right", 48, 205]);
  assert.deepEqual(at(100, 200, "end"), ["right", 148, 205]);
  const arrow = (left: number) => place({ left, top: 200, width: 40, height: 40 }, box, "top", 8, false, view).arrow;
  assert.deepEqual([arrow(130), arrow(0), arrow(260)], [50, 12, 88], "the arrow points at the button, but not from a corner");
  assert.deepEqual(place({ left: 100, top: 200, width: 100, height: 40 }, { width: 200, height: 30 }, "end", 8, false, view).edge, "top");
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("tooltip.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--tooltip-") ? read("tooltip.tsx") + css : tokens).includes(name), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
