// @vitest-environment jsdom
import assert from "node:assert/strict";
import { act, StrictMode, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test, vi } from "vitest";
import { Move } from "../components/move.tsx";
import { useModal } from "./use-modal.ts";

let host: HTMLDivElement;
let root: Root;
let escapes: number;

function Page() {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useModal({
    open,
    dialog,
    focusFirst: close,
    returnTo: card,
    onEscape: () => { escapes++; setOpen(false); },
  });
  return (
    <>
      <nav id="nav"><a href="#x">Link</a></nav>
      <main id="main">
        <p id="beside">Text</p>
        <aside id="already" inert>Off</aside>
        <Move
          open={open}
          transition="none"
          card={<button ref={card} id="card" type="button" onClick={() => setOpen(true)}>Lake</button>}
          detail={
            <div ref={dialog} id="dialog" role="dialog" aria-modal="true" aria-label="Lake" tabIndex={-1}>
              <button ref={close} id="close" type="button" onClick={() => setOpen(false)}>Close</button>
            </div>
          }
        />
      </main>
    </>
  );
}

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const click = (id: string) => act(async () => $(id).click());
const press = (init: KeyboardEventInit, prevent = false) =>
  act(async () => {
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    if (prevent) event.preventDefault();
    window.dispatchEvent(event);
  });

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  escapes = 0;
  // jsdom hides popovers but cannot show them, and nothing hidden can take the focus.
  Object.defineProperty(HTMLElement.prototype, "showPopover", {
    configurable: true,
    value(this: HTMLElement) { this.removeAttribute("popover"); },
  });
  host = document.body.appendChild(document.createElement("div"));
  document.documentElement.style.overflow = "clip";
  root = createRoot(host);
  await act(async () => root.render(<StrictMode><Page /></StrictMode>));
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  document.documentElement.style.overflow = "";
  Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
  vi.unstubAllGlobals();
});

test("open: the page behind is inert, and no parent of the dialog is", async () => {
  await click("card");
  assert.ok($("nav").hasAttribute("inert"));
  assert.ok($("beside").hasAttribute("inert"));
  assert.equal($("dialog").closest("[inert]")?.id, undefined);
  assert.equal(document.documentElement.style.overflow, "hidden");
  assert.equal(document.activeElement?.id, "close");
});

test("closed: everything is as it was, and the focus is back", async () => {
  await click("card");
  await click("close");
  assert.deepEqual([...document.querySelectorAll("[inert]")].map((e) => e.id), ["already"]);
  assert.equal(document.documentElement.style.overflow, "clip");
  assert.equal(document.activeElement?.id, "card");
});

test("Escape asks to close, but only when it is open and nothing inside used the key", async () => {
  await press({ key: "Escape" });
  assert.equal(escapes, 0);
  await click("card");
  await press({ key: "Escape" }, true);
  await press({ key: "Escape", isComposing: true });
  assert.equal(escapes, 0);
  await press({ key: "Escape" });
  assert.equal(escapes, 1);
  assert.equal(document.activeElement?.id, "card");
});

test("removed while open, it gives the page back", async () => {
  await click("card");
  await act(async () => root.render(null));
  assert.equal(document.documentElement.style.overflow, "clip");
  assert.equal(document.querySelectorAll("[inert]").length, 0);
});
