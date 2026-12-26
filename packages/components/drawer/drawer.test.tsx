// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Button } from "../button/button.tsx";
import { Drawer, type DrawerProps } from "./drawer.tsx";
import { wouldClose } from "./drag.ts";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let page: HTMLElement;
let root: Root;
beforeEach(() => {
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
  // jsdom has no popovers. It takes one for hidden, and a hidden part cannot have the focus.
  page.appendChild(document.createElement("style"));
  document.head.appendChild(document.createElement("style")).textContent = "[popover] { display: block !important }";
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  document.head.replaceChildren();
});

function Sample(props: Partial<DrawerProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button id="opener" type="button" onClick={() => setOpen(true)}>Open</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filter claims" description="Choose what you see." footer={<Button>Show</Button>} {...props}>Content</Drawer>
    </>
  );
}
const show = (props: Partial<DrawerProps> = {}) => {
  act(() => root.render(<Sample {...props} />));
  const opener = page.querySelector<HTMLElement>("#opener")!;
  opener.focus();
  act(() => opener.click());
};
const drawer = () => page.querySelector<HTMLElement>(".drawer");
const layer = () => page.querySelector<HTMLElement>(".drawer-layer")!;

/** A finger that goes down the screen by these steps, 10ms each. The drawer is 400 high. */
const swipe = (target: Element, steps: number[], end = "pointerup") => {
  drawer()!.getBoundingClientRect = () => ({ top: 0, left: 0, width: 400, height: 400 }) as DOMRect;
  drawer()!.querySelector<HTMLElement>(".drawer-top")!.setPointerCapture = () => {};
  let [y, time] = [0, 1000];
  const send = (type: string) => {
    const event = new MouseEvent(type, { bubbles: true, clientY: y, button: 0 });
    Object.defineProperties(event, { pointerType: { value: "touch" }, isPrimary: { value: true }, pointerId: { value: 1 }, timeStamp: { value: time } });
    act(() => { target.dispatchEvent(event); });
  };
  send("pointerdown");
  for (const step of steps) {
    [y, time] = [y + step, time + 10];
    send("pointermove");
  }
  send(end);
};
/** Until it is at rest or gone. Not a fixed time, because a busy computer draws fewer frames. */
const settle = async () => {
  const end = performance.now() + 8000;
  do await act(async () => { await new Promise((done) => setTimeout(done, 50)); });
  while (drawer()?.style.translate && performance.now() < end);
};
const title = () => drawer()!.querySelector("h2")!;

test("it takes the focus, switches off the page, and gives the focus back", () => {
  show();
  assert.equal(document.activeElement, drawer());
  assert.ok(page.querySelector("#opener")!.hasAttribute("inert"));
  act(() => { document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); });
  assert.equal(drawer(), null);
  assert.equal(document.activeElement?.id, "opener");
});

test("it has a name, and a close button, because not everybody can drag", () => {
  show({ side: "bottom" });
  assert.equal(document.getElementById(drawer()!.getAttribute("aria-labelledby")!)?.textContent, "Filter claims");
  act(() => drawer()!.querySelector<HTMLElement>('[aria-label="Close"]')!.click());
  assert.equal(drawer(), null);
});

test("it closes if it would slide past half its size", () => {
  assert.deepEqual([wouldClose(201, 0, 400), wouldClose(199, 0, 400), wouldClose(40, 1000, 400), wouldClose(250, -1000, 400)], [true, false, true, false]);
});

test("it follows the finger, and never goes higher than its open place", () => {
  show({ side: "bottom" });
  swipe(title(), [30, 30], "none");
  assert.equal(drawer()!.style.translate, "0px 60px");
  assert.equal(page.querySelector<HTMLElement>(".drawer-backdrop")!.style.opacity, "0.85");
  swipe(title(), [30, -80], "none");
  assert.equal(drawer()!.style.translate, "0px");
});

test("a flick closes it, and a short drag does not", { timeout: 20_000 }, async () => {
  show({ side: "bottom" });
  swipe(title(), [2, 2, 2]);
  await settle();
  assert.deepEqual([drawer()!.style.translate, layer().dataset.held], ["", undefined]);
  swipe(title(), [30, 30, 30]);
  assert.equal(document.activeElement?.id, "opener", "the page can be used at once");
  await settle();
  assert.equal(drawer(), null);
});

test("if the page keeps it open, or the system takes the touch, it slides back", { timeout: 20_000 }, async () => {
  let asked = 0;
  show({ side: "bottom", onClose: () => { asked += 1; } });
  swipe(title(), [30, 30, 30]);
  await settle();
  assert.deepEqual([asked, drawer()!.style.translate], [1, ""]);
  swipe(title(), [30, 30, 30], "pointercancel");
  await settle();
  assert.deepEqual([asked, drawer()!.style.translate], [1, ""]);
});

test("a press on the close button does not start a drag", () => {
  show({ side: "bottom" });
  swipe(drawer()!.querySelector('[aria-label="Close"]')!, [30, 30], "none");
  assert.equal(drawer()!.style.translate, "");
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("drawer.css").replace(/\/\*[^]*?\*\/|@media[^{]*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "elevation", "layout", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("");
  for (const [, name] of css.matchAll(/var\((--(?!drawer-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|sh|z)-/);
  }
  assert.doesNotMatch(css.replaceAll(", 0px)", ")"), /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
