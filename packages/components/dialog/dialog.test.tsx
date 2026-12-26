// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactNode, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Button } from "../button/button.tsx";
import { Dialog, type DialogProps } from "./dialog.tsx";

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

function Sample({ children, ...props }: Partial<DialogProps> & { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);
  return (
    <>
      <button id="opener" type="button" onClick={() => setOpen(true)}>Open</button>
      <Dialog
        open={open}
        onClose={close}
        title={open ? "Delete this claim?" : "Forgotten"}
        description="You cannot undo this."
        footer={<><Button onClick={close}>Keep it</Button><Button variant="danger">Delete</Button></>}
        focusFirst={children ? field : undefined}
        {...props}
      >
        {children && <input ref={field} aria-label="Name" />}
      </Dialog>
    </>
  );
}
const show = (props: Partial<DialogProps> = {}) => {
  act(() => root.render(<Sample {...props} />));
  const opener = page.querySelector<HTMLElement>("#opener")!;
  opener.focus();
  act(() => opener.click());
};
const dialog = () => page.querySelector<HTMLElement>(".dialog");
const layer = () => page.querySelector<HTMLElement>(".dialog-layer")!;
const escape = () => act(() => { document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })); });
const press = (from: Element, to: Element) => act(() => {
  from.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
  (to as HTMLElement).click();
});

test("it takes the focus, switches off the page, and gives the focus back", () => {
  show();
  assert.equal(document.activeElement, dialog());
  assert.ok(page.querySelector("#opener")!.hasAttribute("inert"));
  escape();
  assert.equal(dialog(), null);
  assert.equal(document.activeElement?.id, "opener");
  assert.ok(!page.querySelector("#opener")!.hasAttribute("inert"));
});

test("it has a name and a description", () => {
  show();
  const text = (name: string) => document.getElementById(dialog()!.getAttribute(name)!)?.textContent;
  assert.deepEqual([dialog()!.getAttribute("role"), text("aria-labelledby"), text("aria-describedby")], ["dialog", "Delete this claim?", "You cannot undo this."]);
});

test("a press beside it closes it, but not if it started inside", () => {
  show();
  press(dialog()!, layer());
  assert.ok(dialog());
  press(layer(), layer());
  assert.equal(dialog(), null);
});

test("with `closeOnOutsidePress` off, only that press does nothing", () => {
  show({ closeOnOutsidePress: false });
  press(layer(), layer());
  assert.ok(dialog());
  act(() => dialog()!.querySelector<HTMLElement>('[aria-label="Close"]')!.click());
  assert.equal(dialog(), null);
});

test("a question that must be answered starts on the safe button, and has no close button", () => {
  show({ mustAnswer: true });
  assert.equal(dialog()!.getAttribute("role"), "alertdialog");
  assert.equal(document.activeElement?.textContent, "Keep it");
  assert.equal(dialog()!.querySelector('[aria-label="Close"]'), null);
  press(layer(), layer());
  assert.ok(dialog());
  escape();
  assert.equal(dialog(), null, "Escape means no");
});

test("a form can start in its first field", () => {
  act(() => root.render(<Sample>form</Sample>));
  act(() => page.querySelector<HTMLElement>("#opener")!.click());
  assert.equal(document.activeElement?.getAttribute("aria-label"), "Name");
});

test("while it leaves, it keeps its words and cannot be used", async () => {
  show();
  let finish = () => {};
  const finished = new Promise<void>((done) => { finish = done; });
  layer().getAnimations = () => [{ finished, effect: null }] as unknown as Animation[];
  press(layer(), layer());
  assert.deepEqual([dialog()?.querySelector("h2")?.textContent, dialog()?.hasAttribute("inert")], ["Delete this claim?", true]);
  assert.equal(document.activeElement?.id, "opener", "the page can be used at once");
  await act(async () => { finish(); });
  assert.equal(dialog(), null);
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = read("dialog.css").replace(/\/\*[^]*?\*\/|@media[^{]*/g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "elevation", "layout", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/status.css");
  for (const [, name] of css.matchAll(/var\((--(?!dialog-)[a-z0-9-]+)/g)) {
    assert.ok(name && tokens.includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc|sh|z)-/);
  }
  assert.doesNotMatch(css.replaceAll(", 0px)", ")"), /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
