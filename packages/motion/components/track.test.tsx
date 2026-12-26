// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, createRef, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { restingIndex, Track, type TrackProps } from "./track.tsx";

const css = readFileSync(resolve(import.meta.dirname, "track.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Five items of 100px in a window of 300px, so item 2 rests at 200.
const ITEM = 100;
const VIEW = 300;
let host: HTMLDivElement;
let root: Root | undefined;
let clock: number;
let frames: Map<number, FrameRequestCallback>;
let reduced: boolean;
const scroller = createRef<HTMLDivElement>();

const define = (name: string, get: (this: HTMLElement) => number) =>
  Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get });

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  clock = 0;
  frames = new Map();
  reduced = false;
  let id = 0;
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => (frames.set(++id, f), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
  vi.stubGlobal("onscrollend", null); // This browser knows scrollend.
  define("clientWidth", () => VIEW);
  define("offsetWidth", () => ITEM);
  define("offsetLeft", function () {
    return VIEW / 2 - ITEM / 2 + [...(this.parentElement?.children ?? [])].indexOf(this) * ITEM;
  });
  Element.prototype.scrollTo = function (this: Element, to?: ScrollToOptions | number) {
    if (typeof to === "object") this.scrollLeft = to.left ?? 0;
  } as Element["scrollTo"];
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  for (const name of ["clientWidth", "offsetWidth", "offsetLeft"]) {
    Reflect.deleteProperty(HTMLElement.prototype, name);
  }
});

async function render(selectedIndex: number, more?: Partial<TrackProps>) {
  root ??= createRoot(host);
  await act(async () =>
    root?.render(
      <StrictMode>
        <Track selectedIndex={selectedIndex} scrollerRef={scroller} {...more}>
          {["a", "b", "c", "d", "e"].map((name) => <b key={name}>{name}</b>)}
        </Track>
      </StrictMode>,
    ),
  );
}
const row = () => scroller.current as HTMLDivElement;
const send = (type: string, target: EventTarget = row()) => target.dispatchEvent(new Event(type, { bubbles: true }));
const position = () => Number((host.firstElementChild as HTMLElement).style.getPropertyValue("--track-position"));
function play(ms: number) {
  for (let t = 0; t < ms; t += 10) {
    clock += 10;
    const due = [...frames.values()];
    frames.clear();
    for (const f of due) f(clock);
  }
}
/** The browser scrolls because of the user. */
function swipeTo(...places: number[]) {
  for (const place of places) {
    row().scrollLeft = place;
    send("scroll");
  }
}

test("starts at rest on the selected item, with no motion", async () => {
  await render(2);
  assert.equal(row().scrollLeft, 200);
  assert.equal(position(), 2);
  assert.equal(frames.size, 0);
  assert.equal(restingIndex(row()), 2);
});

test("state leads: the spring takes the row to the new item, then rests", async () => {
  await render(0);
  await render(2);
  assert.equal(row().dataset.leader, "state");
  assert.equal(restingIndex(row()), null);
  play(270);
  assert.ok(row().scrollLeft > 175 && row().scrollLeft < 190, String(row().scrollLeft));
  assert.ok(Math.abs(position() - row().scrollLeft / 100) < 0.01);
  play(1000);
  assert.equal(row().scrollLeft, 200);
  assert.equal(position(), 2);
  assert.equal(row().dataset.leader, "rest");
  assert.equal(frames.size, 0);
});

test("a new choice midway keeps the place and the speed", async () => {
  await render(0);
  await render(2);
  play(100);
  const before = row().scrollLeft;
  await render(0);
  assert.equal(row().scrollLeft, before);
  play(10);
  assert.ok(row().scrollLeft > before);
  play(1500);
  assert.equal(row().scrollLeft, 0);
});

test("the finger leads: position follows, and Track moves nothing itself", async () => {
  await render(0);
  swipeTo(30, 150);
  assert.equal(position(), 1.5);
  assert.equal(row().scrollLeft, 150);
  assert.equal(frames.size, 0);
  assert.equal(restingIndex(row()), null);
  swipeTo(200);
  send("scrollend");
  assert.equal(restingIndex(row()), 2);
  await render(2); // Interaction answers.
  assert.equal(frames.size, 0);
});

test("interaction may choose items the finger passes, and the row is not pulled back", async () => {
  await render(0);
  swipeTo(60, 160, 260);
  await render(1);
  assert.equal(row().dataset.leader, "finger");
  assert.equal(frames.size, 0);
  assert.equal(row().scrollLeft, 260);
});

test("a rejected choice springs back", async () => {
  await render(0);
  swipeTo(100);
  send("scrollend");
  await render(1);
  await render(0);
  assert.equal(row().dataset.leader, "state");
  play(1500);
  assert.equal(row().scrollLeft, 0);
});

test("a finger stops the moving row. Let go, it goes to the nearest item and says so", async () => {
  await render(0);
  await render(3);
  play(150);
  const caught = row().scrollLeft;
  assert.ok(caught > 150 && caught < 250, String(caught));
  send("pointerdown");
  play(200);
  assert.equal(row().scrollLeft, caught);
  assert.equal(row().dataset.leader, "caught");
  send("scrollend"); // Left over from the spring. The finger is still down.
  assert.equal(row().dataset.leader, "caught");
  let heard: number | null = null;
  row().addEventListener("scrollend", () => { heard = restingIndex(row()); });
  send("pointerup", window);
  vi.advanceTimersByTime(200);
  play(1500);
  assert.equal(row().scrollLeft, 200);
  assert.equal(heard, 2);
});

test("with no transition, and with reduced motion, the row jumps", async () => {
  await render(0);
  await render(2, { transition: "none" });
  assert.equal(row().scrollLeft, 200);
  assert.equal(position(), 2);
  reduced = true;
  await render(4);
  assert.equal(row().scrollLeft, 400);
  assert.equal(position(), 4);
  assert.equal(frames.size, 0);
});

test("the in-app reduced-motion setting works like the system setting", async () => {
  host.dataset.reducedMotion = "true";
  await render(0);
  swipeTo(60);
  assert.equal(position(), 0);
  swipeTo(100);
  send("scrollend");
  await render(1);
  assert.equal(position(), 1);
  await render(4);
  assert.equal(row().scrollLeft, 400);
  assert.equal(frames.size, 0);
});

test("plays slower with --motion-time-scale, and jumps when it is 0", async () => {
  await render(0);
  await render(2);
  play(100);
  const normal = row().scrollLeft;
  play(1500);
  await render(0, { transition: "none" });

  const native = window.getComputedStyle.bind(window);
  let time = "10";
  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
    const style = native(element);
    vi.spyOn(style, "getPropertyValue").mockImplementation(() => time);
    return style;
  });
  await render(2);
  play(1000);
  assert.ok(Math.abs(row().scrollLeft - normal) < 0.5, `${row().scrollLeft} and ${normal}`);
  time = "0";
  await render(4);
  assert.equal(row().scrollLeft, 400);
  assert.equal(row().dataset.leader, "rest");
  assert.equal(frames.size, 0);
});

test("reduced motion: linked parts change only when the choice changes", async () => {
  reduced = true;
  await render(0);
  swipeTo(60, 100);
  assert.equal(position(), 0);
  send("scrollend");
  await render(1);
  assert.equal(position(), 1);
});

test("a browser without scrollend still gets one", async () => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, "onscrollend");
  await render(0);
  let heard: number | null = null;
  row().addEventListener("scrollend", () => { heard = restingIndex(row()); });
  swipeTo(100);
  vi.advanceTimersByTime(200);
  assert.equal(heard, 1);
});

test("a new render does not undo the position", async () => {
  await render(0);
  swipeTo(150);
  await render(0, { className: "x" });
  assert.equal(position(), 1.5);
});

test("stops its frames, timers and listeners when removed midway", async () => {
  await render(0);
  await render(3);
  play(50);
  const element = row();
  await act(async () => root?.unmount());
  root = undefined;
  assert.equal(frames.size, 0);
  assert.equal(vi.getTimerCount(), 0);
  element.scrollLeft = 90;
  send("scroll", element);
  assert.equal(element.dataset.leader, "rest");
});

test("renders on the server and hydrates in Strict Mode with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = <StrictMode><Track selectedIndex={1} unselectedScale={0.8} linked={<i>x</i>}><b>a</b><b>b</b></Track></StrictMode>;
  host.innerHTML = renderToString(app);
  assert.match(host.innerHTML, /--track-position:\s*1/);
  await act(async () => { root = hydrateRoot(host, app); });
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS has no timing of its own, and changes only scale", () => {
  assert.doesNotMatch(css, /transition|animation|\d+m?s\b|smooth/);
});

test("the items never set the width of the row, or a grid parent would grow without end", () => {
  assert.match(css, /\.motion-track-row \{[^}]*contain: inline-size;/);
});

test("none midway, back to where it came from, turns around with no jump", async () => {
  await render(0);
  await render(2);
  play(100);
  const before = row().scrollLeft;
  await render(0, { transition: "none" });
  assert.equal(row().scrollLeft, before);
  assert.equal(row().dataset.leader, "state");
  play(1500);
  assert.equal(row().scrollLeft, 0);
  assert.equal(row().dataset.leader, "rest");
});

test("none at rest jumps back, also right after a move has ended", async () => {
  await render(0);
  await render(2);
  play(1500);
  await render(0, { transition: "none" });
  assert.equal(row().scrollLeft, 0);
  assert.equal(frames.size, 0);
});

test("none midway to a new item jumps: arrow keys have no motion", async () => {
  await render(0);
  await render(2);
  play(100);
  await render(3, { transition: "none" });
  assert.equal(row().scrollLeft, 300);
  assert.equal(frames.size, 0);
});

test("none midway with reduced motion switched on jumps", async () => {
  await render(0);
  await render(2);
  play(100);
  reduced = true;
  await render(0, { transition: "none" });
  assert.equal(row().scrollLeft, 0);
  assert.equal(frames.size, 0);
});
