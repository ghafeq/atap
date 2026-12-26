// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { Move, type MoveProps, MoveShared } from "./move.tsx";

const read = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("move.css");
const tokens = read("../tokens.css");

let host: HTMLDivElement;
let root: Root | undefined;
let clock: number;
let frames: Map<number, FrameRequestCallback>;
let cardRect: DOMRect;
let reduced: boolean;

const rect = (x: number, y: number, width: number, height: number) =>
  ({ x, y, width, height, left: x, top: y, right: x + width, bottom: y + height }) as DOMRect;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  clock = 0;
  frames = new Map();
  cardRect = rect(100, 300, 200, 100);
  reduced = false;
  let id = 0;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => (frames.set(++id, f), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
  // jsdom has no layout, so the test gives each element its place.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.id === "card") return cardRect;
    if (this.matches(".motion-move-surface")) return rect(0, 0, 1000, 800);
    if (this.matches("[data-move-shared]")) {
      return this.closest(".motion-move-surface") ? rect(50, 60, 400, 40) : rect(110, 310, 100, 20);
    }
    return rect(0, 0, 0, 0);
  });
  for (const [name, size] of [["offsetWidth", 1000], ["offsetHeight", 800]] as const) {
    Object.defineProperty(HTMLElement.prototype, name, {
      configurable: true,
      get(this: HTMLElement) {
        return this.matches(".motion-move-surface") ? size : cardRect[name === "offsetWidth" ? "width" : "height"];
      },
    });
  }
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, "offsetWidth");
  Reflect.deleteProperty(HTMLElement.prototype, "offsetHeight");
});

const card = (
  <button type="button" id="card">
    <MoveShared name="title"><b>Title</b></MoveShared>
    <i>Tap</i>
  </button>
);
const detail = (
  <article>
    <header>
      <MoveShared name="title"><b>Title</b></MoveShared>
      <button type="button">Close</button>
    </header>
    <p>Text</p>
  </article>
);

async function render(open: boolean, transition?: MoveProps["transition"]) {
  root ??= createRoot(host);
  await act(async () =>
    root?.render(
      <StrictMode><Move open={open} card={card} detail={detail} transition={transition} /></StrictMode>,
    ),
  );
}
/** Runs animation frames for this long. */
async function play(ms: number) {
  await act(async () => {
    for (let t = 0; t < ms; t += 10) {
      clock += 10;
      const due = [...frames.values()];
      frames.clear();
      for (const f of due) f(clock);
    }
  });
}
function slowBy(value: string) {
  const native = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
    const style = native(element);
    return new Proxy(style, {
      get: (_, name) =>
        name === "getPropertyValue"
          ? (property: string) => property === "--motion-time-scale" ? value : style.getPropertyValue(property)
          : Reflect.get(style, name),
    });
  });
}
const surface = () => host.querySelector<HTMLElement>(".motion-move-surface");
const scaleNow = () => Number(/scale\(([\d.]+)\)/.exec(surface()?.style.transform ?? "")?.[1] ?? 1);

test("closed: only the card is on the page", async () => {
  await render(false);
  assert.equal(surface(), null);
  assert.equal(host.querySelector(".motion-move-card")?.hasAttribute("inert"), false);
});

test("opens from the card, ends full size, and leaves nothing behind", async () => {
  await render(false);
  await render(true);
  assert.equal(scaleNow(), 0.2);
  assert.equal(host.querySelector(".motion-move-card")?.getAttribute("data-state"), "away");
  await play(270);
  assert.ok(scaleNow() > 0.88, String(scaleNow()));
  await play(1000);
  assert.equal(surface()?.getAttribute("style") || "", "");
  assert.equal(frames.size, 0);
  assert.equal(host.querySelectorAll("[data-move-fades], [data-move-travels], [data-motion]").length, 0);
  assert.equal(host.querySelector(".motion-move-copy")?.childElementCount, 0);
});

test("closes to where the card is now, then removes the detail", async () => {
  await render(true);
  await render(false);
  assert.ok(surface()?.hasAttribute("inert"));
  assert.equal(host.querySelector(".motion-move-card")?.getAttribute("data-state"), "returning");
  await play(100);
  cardRect = rect(100, 250, 200, 100); // The page scrolled midway.
  await play(400);
  const y = Number(/translate\([-\d.]+px, ([-\d.]+)px\)/.exec(surface()?.style.transform ?? "")?.[1]);
  assert.ok(Math.abs(y - 250) < 6, String(y));
  await play(1000);
  assert.equal(surface(), null);
  assert.equal(host.querySelector(".motion-move-card")?.hasAttribute("data-state"), false);
});

test("closed midway: the same surface turns back with no jump", async () => {
  await render(false);
  await render(true);
  await play(100);
  const element = surface();
  const before = scaleNow();
  await render(false);
  assert.equal(scaleNow(), before);
  assert.equal(surface(), element);
  await play(10);
  assert.ok(scaleNow() > before, "it keeps its speed");
  await play(1500);
  assert.equal(surface(), null);
});

test("with no transition: closes at once at rest, but turns back if moving", async () => {
  await render(true);
  await render(false, "none");
  assert.equal(surface(), null);
  await render(true);
  await play(100);
  await render(false, "none");
  assert.ok(surface());
  await play(1500);
  assert.equal(surface(), null);
});

test("with no transition: opens at once", async () => {
  await render(false);
  await render(true, "none");
  assert.equal(surface()?.dataset.motion, undefined);
  assert.equal(frames.size, 0);
});

test("shared parts travel, the rest fades, and the surface itself stays solid", async () => {
  await render(false);
  await render(true);
  const fading = [...host.querySelectorAll("[data-move-fades]")].map((e) => e.textContent);
  assert.deepEqual(fading, ["Close", "Text"]);
  const title = surface()?.querySelector<HTMLElement>("article [data-move-shared]");
  assert.ok(title?.style.transform.includes("scale"));
  const copy = host.querySelector<HTMLElement>(".motion-move-copy [data-move-shared]");
  assert.equal(copy?.style.visibility, "hidden");
});

test("sets the start of each fade before transitions are on", async () => {
  await render(false);
  const seen: string[] = [];
  const native = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth");
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get(this: HTMLElement) {
      const { motion, content, shown } = this.dataset;
      if (motion) seen.push([motion, content ?? shown].join(" "));
      return native?.get?.call(this);
    },
  });
  await render(true);
  assert.ok(seen.includes("start card"), seen.join());
  assert.ok(!seen.includes("spring card"), seen.join());
  assert.equal(surface()?.dataset.motion, "spring");
  assert.equal(surface()?.dataset.content, "detail");
  for (const [rule] of css.matchAll(/[^{}]+\{[^}]*transition:[^}]*\}/g)) {
    assert.match(rule, /data-motion="(spring|fade)"/);
  }
});

test("the copy of the card has no id and cannot be reached", async () => {
  await render(false);
  await render(true);
  assert.equal(document.querySelectorAll("#card").length, 1);
  assert.ok(host.querySelector(".motion-move-copy")?.hasAttribute("inert"));
});

for (const [name, setUp] of [
  ["reduced motion", () => { reduced = true; }],
  ["the in-app reduced-motion setting", () => { host.dataset.reducedMotion = "true"; }],
  ["a card out of view", () => { cardRect = rect(100, 5000, 200, 100); }],
  ["a card that is gone", () => { cardRect = rect(0, 0, 0, 0); }],
] as const) {
  test(`${name}: fades in place and runs no spring`, async () => {
    setUp();
    await render(true);
    let done = () => {};
    const finished = new Promise<void>((r) => { done = r; });
    Element.prototype.getAnimations = () => [{ finished } as unknown as Animation];
    await render(false);
    assert.equal(surface()?.dataset.motion, "fade");
    assert.equal(surface()?.dataset.shown, "false");
    assert.equal(surface()?.style.transform, "");
    assert.equal(frames.size, 0);
    await act(async () => done());
    assert.equal(surface(), null);
    assert.equal(host.querySelectorAll("[data-motion]").length, 0);
    Reflect.deleteProperty(Element.prototype, "getAnimations");
  });
}

test("plays slower with --motion-time-scale, along the same path", async () => {
  await render(false);
  await render(true);
  await play(100);
  const normal = scaleNow();
  await act(async () => root?.unmount());
  root = undefined;

  slowBy("10");
  await render(false);
  await render(true);
  await play(1000);
  assert.ok(Math.abs(scaleNow() - normal) < 0.001, `${scaleNow()} and ${normal}`);
  assert.ok(surface()?.dataset.motion);
});

test("skips the motion when --motion-time-scale is 0", async () => {
  slowBy("0");
  await render(false);
  await render(true);
  assert.equal(frames.size, 0);
  assert.equal(surface()?.dataset.motion, undefined);
  await render(false);
  assert.equal(surface(), null);
});

test("ignores a --motion-time-scale that makes no sense", async () => {
  slowBy("feedback");
  await render(false);
  await render(true);
  await play(270);
  assert.ok(scaleNow() > 0.88);
});

test("stops its frames and listeners when removed midway", async () => {
  const add = vi.spyOn(window, "addEventListener");
  const remove = vi.spyOn(window, "removeEventListener");
  await render(false);
  await render(true);
  await play(50);
  await act(async () => root?.unmount());
  root = undefined;
  assert.equal(frames.size, 0);
  const listener = add.mock.calls.find(([type]) => type === "resize")?.[1];
  assert.ok(listener);
  assert.ok(remove.mock.calls.some(([type, f]) => type === "resize" && f === listener));
});

test("renders on the server, closed and open, and hydrates with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = (
    <StrictMode>
      <Move open={false} card={<b>a</b>} detail={<p>closed</p>} />
      <Move open card={<b>b</b>} detail={<p>opened</p>} />
    </StrictMode>
  );
  host.innerHTML = renderToString(app);
  assert.ok(host.textContent?.includes("opened"));
  assert.ok(!host.textContent?.includes("closed"));
  await act(async () => { root = hydrateRoot(host, app); });
  assert.equal(frames.size, 0);
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS animates only opacity, with times and curves from the tokens", () => {
  const all = [...css.matchAll(/transition:\s*([^;]+);/g)].map((m) => m[1] ?? "");
  assert.ok(all.length > 0);
  for (const value of all) {
    assert.match(value, /^opacity var\(--motion-/);
    assert.doesNotMatch(value.replace(/var\(--[\w-]+\)/g, ""), /\d|ease|linear/);
  }
  for (const name of new Set(css.match(/--motion-[\w-]+/g))) {
    assert.ok(tokens.includes(`${name}:`), `${name} is missing`);
  }
});
