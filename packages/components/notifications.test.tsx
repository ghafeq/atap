// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test, vi } from "vitest";
import { AlertSlot } from "./alert/alert-slot.tsx";
import { Alert } from "./alert/alert.tsx";
import { resetToasts } from "./toast/toast-store.ts";
import { closeToast, toast, Toaster } from "./toast/toast.tsx";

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
  resetToasts();
  page.remove();
  vi.useRealTimers();
});
const show = (element: ReactElement) => act(() => root.render(element));
const all = (selector: string) => [...page.querySelectorAll<HTMLElement>(selector)];
const text = (selector: string) => page.querySelector(selector)?.textContent;
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const titles = () => all(".toast .flow-word:not([data-off])").map((word) => word.textContent);
const press = (name: string) => act(async () => {
  const button = all("button").find((one) => (one.getAttribute("aria-label") ?? one.textContent) === name);
  assert.ok(button, name);
  button.click();
});

test("the buttons take the colour of the alert, or are grey where only the icon has it", () => {
  const buttons = () => page.querySelector<HTMLElement>(".alert-action")?.dataset.buttons;
  show(<Alert title="Declined" status="danger" action={<button type="button">Pay</button>} onDismiss={() => {}} />);
  assert.deepEqual([buttons(), page.querySelector<HTMLElement>(".alert-dismiss")?.dataset.variant], ["inherit", "inherit"]);
  show(<Alert title="Declined" status="danger" variant="badge" action={<button type="button">Pay</button>} />);
  assert.equal(buttons(), "outline");
});

test("an alert says its status in words, not only with its icon", () => {
  show(<Alert title="Card expires" status="warning">Add a new one.</Alert>);
  assert.equal(text(".alert-title"), "Warning: Card expires");
  assert.equal(text(".alert-message"), "Add a new one.");
  assert.equal(all("button").length, 0);
});

test("a picture takes the place of the icon, and the status is still said", () => {
  show(<Alert title="Kai joined" status="info" variant="boxed" picture={<img src="kai.png" alt="" />} />);
  assert.equal(all(".alert-mark img").length, 1);
  assert.equal(all(".alert-mark .icon").length, 0);
  assert.ok(text(".alert-title")?.endsWith(": Kai joined"));
  assert.equal(page.querySelector<HTMLElement>(".alert")?.dataset.variant, "boxed");
});

test("an alert slot keeps its live regions. Only danger interrupts.", () => {
  show(<AlertSlot>{null}</AlertSlot>);
  const [polite, urgent] = [page.querySelector("[role=status]"), page.querySelector("[role=alert]")];
  assert.ok(page.querySelector(".alert-slot[data-empty]"));
  show(<AlertSlot><Alert title="Declined" status="danger" /></AlertSlot>);
  assert.equal(page.querySelector("[role=alert]"), urgent);
  assert.deepEqual([polite?.textContent, urgent?.textContent], ["", "Error: Declined"]);
  show(<AlertSlot><Alert title="Paid" status="success" /></AlertSlot>);
  assert.deepEqual([polite?.textContent, urgent?.textContent], ["Success: Paid", ""]);
});

test("closing an alert keeps the focus in its place", () => {
  const alert = <Alert title="Hello" onDismiss={() => {}} />;
  show(<AlertSlot>{alert}</AlertSlot>);
  page.querySelector<HTMLElement>("button")?.focus();
  show(<AlertSlot>{null}</AlertSlot>);
  assert.equal(document.activeElement, page.querySelector(".alert-slot"));
  assert.equal(all(".alert").length, 0);
});

test("plain news leaves by itself. Trouble, work and things to do stay.", async () => {
  show(<Toaster />);
  act(() => {
    toast({ title: "Copied" });
    toast({ title: "Declined", status: "danger" });
    toast({ title: "Sending", loading: true });
    toast({ title: "Deleted", action: { label: "Undo", onPress: () => {} } });
  });
  assert.deepEqual(titles(), ["Deleted", "Sending", "Declined", "Copied"]);
  await wait(6100);
  assert.deepEqual(titles(), ["Deleted", "Sending", "Declined"]);
});

test("the time stops under the pointer, and starts again after it", async () => {
  show(<Toaster />);
  act(() => void toast({ title: "Copied" }));
  const list = page.querySelector("ol");
  const point = (type: string) => act(() => {
    const event = new MouseEvent(type, { bubbles: true, relatedTarget: document.body });
    Object.defineProperty(event, "pointerType", { value: "mouse" });
    list?.dispatchEvent(event);
  });
  await wait(5000);
  point("pointerover");
  await wait(20000);
  assert.deepEqual(titles(), ["Copied"]);
  point("pointerout");
  await wait(5000);
  assert.deepEqual(titles(), ["Copied"]);
  await wait(1100);
  assert.deepEqual(titles(), []);
});

test("the same id changes the toast. A closed one comes back with its result.", async () => {
  show(<Toaster />);
  act(() => void toast({ id: "claim", title: "Sending", loading: true }));
  const box = page.querySelector(".toast");
  act(() => void toast({ id: "claim", title: "Sent", status: "success" }));
  assert.equal(page.querySelector(".toast"), box);
  assert.deepEqual(titles(), ["Sent"]);
  await act(async () => closeToast("claim"));
  assert.deepEqual(titles(), []);
  act(() => void toast({ id: "claim", title: "Not sent", status: "danger" }));
  assert.deepEqual(titles(), ["Not sent"]);
});

test("the same words are announced again, and a failure interrupts", () => {
  show(<Toaster />);
  act(() => void toast({ title: "Copied" }));
  const first = page.querySelector("[role=status] > span");
  act(() => void toast({ title: "Copied" }));
  assert.equal(text("[role=status]"), "Copied");
  assert.notEqual(page.querySelector("[role=status] > span"), first);
  act(() => void toast({ title: "Not sent", message: "You are offline.", status: "danger" }));
  assert.deepEqual([text("[role=status]"), text("[role=alert]")], ["", "Not sent. You are offline."]);
});

test("an action closes its toast, unless it changed it", async () => {
  show(<Toaster />);
  const done = vi.fn();
  act(() => void toast({ title: "Deleted", action: { label: "Undo", onPress: done } }));
  await press("Undo");
  assert.equal(done.mock.calls.length, 1);
  assert.deepEqual(titles(), []);
  act(() => void toast({ id: "a", title: "Deleted", action: { label: "Undo", onPress: () => void toast({ id: "a", title: "Restored" }) } }));
  await press("Undo");
  assert.deepEqual(titles(), ["Restored"]);
});

test("Escape closes the toast with the focus, and the focus goes back", async () => {
  show(<><button type="button">Save</button><Toaster /></>);
  const save = all("button")[0];
  act(() => save?.focus());
  act(() => void toast({ title: "Copied" }));
  // jsdom knows the attribute but cannot open it, and does not focus what it takes for hidden.
  page.querySelector("ol")?.removeAttribute("popover");
  act(() => page.querySelector<HTMLElement>(".toast-close")?.focus());
  assert.notEqual(document.activeElement, save);
  await act(async () => void document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
  // The first Escape may belong to the tooltip of the close button.
  if (titles().length) await act(async () => void document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
  assert.deepEqual(titles(), []);
  assert.equal(document.activeElement, save);
});

test("behind a dialog only the latest toast waits, and it is announced afterwards", async () => {
  show(<div id="beside"><Toaster /></div>);
  const beside = page.querySelector("#beside");
  await act(async () => beside?.setAttribute("inert", ""));
  act(() => {
    toast({ title: "First" });
    toast({ title: "Second" });
  });
  assert.equal(text("[role=status]"), "");
  await wait(20000);
  await act(async () => beside?.removeAttribute("inert"));
  assert.deepEqual(titles(), ["Second"]);
  assert.equal(text("[role=status]"), "Second");
  await wait(6100);
  assert.deepEqual(titles(), []);
});

test("the styles use tokens only", () => {
  for (const file of ["alert/alert.css", "toast/toast.css"]) {
    const css = readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgb|\d+ms|cubic-bezier|--(palette|du|ea|sc|sp|sz|rd)-/, file);
  }
});

test("a result in a toast is filled, and plain news is a line icon", async () => {
  show(<Toaster />);
  for (const status of ["success", "warning", "danger"] as const) {
    await act(async () => void toast({ id: "one", title: status, status }));
    assert.equal(all(".toast-mark .loader-mark")[0]?.dataset.status, status);
    assert.equal(all(".toast-icon").length, 0);
  }
  await act(async () => void toast({ id: "one", title: "Copied", status: undefined }));
  assert.equal(all(".toast-mark .loader-mark").length, 0);
  assert.equal(all(".toast-icon .icon").length, 1);
});

test("after work, a toast keeps its ring, so it can close and fill", async () => {
  show(<Toaster />);
  await act(async () => void toast({ id: "one", title: "Sending", loading: true }));
  const mark = page.querySelector(".toast-mark .loader-mark");
  await act(async () => void toast({ id: "one", title: "Sent", status: "success" }));
  assert.ok(mark);
  assert.equal(page.querySelector(".toast-mark .loader-mark"), mark);
});
