// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { Sequence, type SequenceProps } from "./sequence.tsx";

const read = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("sequence.css");
const tokens = read("../tokens.css");

let host: HTMLDivElement;
let root: Root | undefined;
let endMotion: () => Promise<void>;
let pending: (() => void)[];

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  // jsdom runs no transitions, so they end when the test says so.
  pending = [];
  Element.prototype.getAnimations = () => [
    {
      playState: "running",
      finished: new Promise<void>((done) => pending.push(done)),
    } as unknown as Animation,
  ];
  endMotion = () => act(async () => { for (const done of pending.splice(0)) done(); });
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "getAnimations");
});

type Transition = SequenceProps["transition"];
const success = (done: boolean, transition?: Transition, sweep?: boolean): SequenceProps =>
  ({ variant: "success", done, transition, sweep, badge: <i>badge</i>, message: "Saved" });
const reveal = (done: boolean, transition?: Transition): SequenceProps =>
  ({ variant: "reveal", done, transition, object: <i>card</i>, waiting: "Wait", details: <button type="button">Go</button> });

async function render(props: SequenceProps) {
  root ??= createRoot(host);
  await act(async () => root?.render(<StrictMode><Sequence {...props} /></StrictMode>));
}
const box = () => host.firstElementChild as HTMLElement;
const find = (name: string) => host.querySelector<HTMLElement>(`.motion-sequence-${name}`);

test("success: not shown before it is done", async () => {
  await render(success(false));
  assert.equal(box().dataset.entrance, "none");
  assert.ok(box().hasAttribute("inert"));
});

test("success: plays when done, and can be used at once", async () => {
  await render(success(false));
  await render(success(true));
  assert.equal(box().dataset.entrance, "playing");
  assert.equal(box().hasAttribute("inert"), false);
});

test("success: leaves in one fade, then is ready to play from the start", async () => {
  await render(success(true));
  await render(success(false));
  assert.equal(box().dataset.done, "false");
  assert.equal(box().dataset.entrance, "playing"); // The steps are held, not undone.
  await endMotion();
  assert.equal(box().dataset.entrance, "none");
});

test("success: done again midway turns the fade back on the same elements", async () => {
  await render(success(true));
  const message = find("message");
  await render(success(false));
  await render(success(true));
  await endMotion();
  assert.equal(box().dataset.entrance, "playing");
  assert.equal(find("message"), message);
});

test("success: with no transition it is just there, or just gone", async () => {
  await render(success(true, "none"));
  assert.equal(box().dataset.entrance, "still");
  await render(success(true)); // Changing only the transition plays nothing.
  assert.equal(box().dataset.entrance, "still");
  await render(success(false, "none"));
  assert.equal(box().dataset.entrance, "none");
});

test("success: the sweep is off unless asked for", async () => {
  await render(success(true));
  assert.equal(find("sweep"), null);
  await render(success(true, undefined, true));
  assert.ok(find("sweep"));
});

test("reveal: the old text leaves the page after its fade, and the object stays", async () => {
  await render(reveal(false));
  const object = find("object");
  assert.equal(find("details"), null);
  await render(reveal(true));
  assert.ok(find("waiting")?.hasAttribute("inert"));
  assert.equal(find("details")?.hasAttribute("inert"), false);
  await endMotion();
  assert.equal(find("waiting"), null);
  assert.equal(find("object"), object);
});

test("reveal: ended early, the same elements turn back", async () => {
  await render(reveal(false));
  const waiting = find("waiting");
  await render(reveal(true));
  await render(reveal(false));
  assert.equal(find("waiting"), waiting);
  assert.equal(waiting?.hasAttribute("inert"), false);
  assert.equal(waiting?.getAttribute("style") || "", "");
  assert.ok(find("details")?.hasAttribute("inert"));
  await endMotion();
  assert.equal(find("details"), null);
});

test("reveal: ended early, the details stay until their own fade ends", async () => {
  await render(reveal(false));
  await render(reveal(true));
  // Turning back cancels the old transitions while React updates the page.
  // Without act, because act hides the gap between the update and its effects.
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
  let cancelled = false;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (!cancelled && find("details")?.dataset.leaving !== undefined) {
      cancelled = true;
      for (const done of pending.splice(0)) done();
    }
    return { left: 0, top: 0, width: 0 } as DOMRect;
  });
  root?.render(<StrictMode><Sequence {...reveal(false)} /></StrictMode>);
  await new Promise((done) => setTimeout(done, 50));
  assert.ok(cancelled);
  assert.ok(find("details"));
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

test("reveal: with no transition the change is instant", async () => {
  await render(reveal(false));
  await render(reveal(true, "none"));
  assert.equal(find("waiting"), null);
  assert.equal(box().dataset.animate, "false");
});

for (const [reduced, by] of [[false, ""], [true, " (system)"], [true, " (in-app)"]] as const) {
  test(`reveal: the object ${reduced ? "fades in place with reduced motion" : "starts from its old place"}${by}`, async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: by === " (system)" }));
    if (by === " (in-app)") host.dataset.reducedMotion = "true";
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const top = this.closest('[data-animate="true"]') ? 40 : 100;
      return { left: 0, top, width: 50 } as DOMRect;
    });
    await render(reveal(false));
    let start = "";
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      get(this: HTMLElement) { start = this.style.cssText; return 0; },
    });
    await render(reveal(true));
    Reflect.deleteProperty(HTMLElement.prototype, "offsetWidth");
    assert.equal(/translate: 0px 60px/.test(start), !reduced, start);
    assert.equal(/opacity: 0/.test(start), reduced, start);
    assert.equal(find("object")?.getAttribute("style") || "", "");
  });
}

test("does nothing after unmount while a fade is still running", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  await render(reveal(false));
  await render(reveal(true));
  await act(async () => root?.unmount());
  root = undefined;
  await endMotion();
  assert.equal(error.mock.calls.length, 0);
});

test("renders on the server and hydrates in Strict Mode with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = <StrictMode><Sequence {...success(true)} /><Sequence {...reveal(false)} /></StrictMode>;
  host.innerHTML = renderToString(app);
  await act(async () => { root = hydrateRoot(host, app); });
  assert.ok(host.textContent?.includes("Saved"));
  assert.ok(host.textContent?.includes("Wait"));
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS takes every time, curve, scale and distance from the tokens", () => {
  for (const [, value] of css.matchAll(/(?:transition|animation)[\w-]*:\s*([^;]+);/g)) {
    const plain = (value ?? "").replace(/var\(--[\w-]+\)/g, "").replace(/\b0ms\b/g, "");
    assert.doesNotMatch(plain, /\d|cubic-bezier|\bease|\blinear/, value);
  }
  assert.doesNotMatch(css, /scale:\s*[\d.]/);
  for (const name of new Set(css.match(/--motion-[\w-]+/g))) {
    assert.ok(tokens.includes(`${name}:`), `${name} is missing`);
  }
});

test("the CSS moves only the properties the spec lists", () => {
  const moved = new Set<string>();
  for (const [, body] of css.matchAll(/from\s*\{([^}]*)\}/g)) {
    for (const [, name] of (body ?? "").matchAll(/([\w-]+):/g)) moved.add(name ?? "");
  }
  for (const [, name] of css.matchAll(/transition:\s*([\w-]+)/g)) moved.add(name ?? "");
  moved.delete("none");
  assert.deepEqual([...moved].sort(), ["opacity", "scale", "stroke-dashoffset", "translate"]);
});

test("the in-app reduced-motion setting has the same rules as the system setting", () => {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  const system = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  const inApp = css.slice(css.indexOf("\n}", start) + 2);
  const flat = (text: string) => text.replace(/\s+/g, " ").trim();
  assert.ok(flat(system).length > 0);
  assert.equal(flat(inApp).replaceAll('[data-reduced-motion="true"] ', ""), flat(system));
  assert.equal(inApp.split('[data-reduced-motion="true"]').length, inApp.split("{").length);
});

test("changing the reduced-motion setting replays nothing", () => {
  // A new animation name, or going in and out of display: none, starts an animation again.
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.doesNotMatch(reduced, /animation(-name)?:|display:/);
});

for (const reduced of [false, true]) {
  const name = reduced ? "reduced motion" : "normal motion";
  const begin = () => { host.dataset.reducedMotion = String(reduced); };

  test(`${name}, success: none midway fades from here, and is instant at rest`, async () => {
    begin();
    await render(success(false));
    await render(success(true, "sequence", true));
    await render(success(false, "none", true));
    assert.equal(box().dataset.entrance, "playing");
    await endMotion();
    assert.equal(box().dataset.entrance, "none");
    await render(success(true));
    await endMotion();
    await render(success(false, "none"));
    assert.equal(box().dataset.entrance, "none");
  });

  test(`${name}, success: done again with none, midway through the fade, turns back`, async () => {
    begin();
    await render(success(true));
    await render(success(false));
    await render(success(true, "none"));
    assert.equal(box().dataset.entrance, "playing");
  });

  test(`${name}, reveal: none midway turns back, and is instant at rest`, async () => {
    begin();
    await render(reveal(false));
    await render(reveal(true));
    await render(reveal(false, "none"));
    assert.equal(box().dataset.animate, "true");
    assert.ok(find("details")?.hasAttribute("data-leaving"));
    await endMotion();
    assert.equal(find("details"), null);
    await render(reveal(true));
    await endMotion();
    await render(reveal(false, "none"));
    assert.equal(box().dataset.animate, "false");
    assert.equal(find("details"), null);
  });
}

test("reveal: none midway through its first arrival turns back too", async () => {
  await render(reveal(true));
  assert.equal(find("waiting"), null);
  await render(reveal(false, "none"));
  assert.equal(box().dataset.animate, "true");
});
