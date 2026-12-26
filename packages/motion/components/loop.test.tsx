// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { driftFragment } from "../webgl/drift.shaders.ts";
import { Loop, type LoopProps } from "./loop.tsx";

const fake = vi.hoisted(() => ({
  works: true,
  drawn: [] as number[],
  colors: [] as string[],
  alive: 0,
  lose: () => {},
}));
vi.mock("../webgl/drift.ts", () => ({
  createDrift: (onLost: () => void) => {
    if (!fake.works) return null;
    fake.alive++;
    fake.lose = onLost;
    const canvas = document.createElement("canvas");
    return {
      canvas,
      setColors: (colors: readonly (readonly number[])[]) =>
        fake.colors.push(colors.map((c) => c.map((n) => Math.round(n * 255)).join(" ")).join(", ")),
      setSize: () => {},
      draw: (phase: number) => fake.drawn.push(phase),
      destroy: () => { fake.alive--; canvas.remove(); },
    };
  },
}));

const read = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("loop.css");
const tokens = read("../tokens.css");

/** The colors this pretend browser can paint. */
const PAINT: Record<string, number[]> = {
  gray: [128, 128, 128],
  red: [255, 0, 0],
  "rgb(255, 0, 0)": [255, 0, 0],
  "rgb(17, 34, 51)": [17, 34, 51],
  "#fff": [255, 255, 255],
  "oklch(0.5 0 0)": [99, 99, 99],
  "#112233": [17, 34, 51],
  "#445566": [68, 85, 102],
  "#778899": [119, 136, 153],
};
/** jsdom has no canvas. Like a real one, it ignores a color it cannot read. */
function pretendPen() {
  let now = PAINT.gray;
  return {
    set fillStyle(color: string) { now = PAINT[color.replace(/^rgb\(from (.*) r g b \/ 1\)$/, "$1")] ?? now; },
    clearRect: () => {},
    fillRect: () => {},
    getImageData: () => ({ data: [...(now ?? []), 255] }),
  };
}
const shown = () => fake.colors.at(-1);
const drawnInCss = () =>
  [1, 2, 3]
    .map((n) => layer().style.getPropertyValue(`--loop-drawn-${n}`).replace(/rgb\((.*)\)/, "$1"))
    .join(", ");

let host: HTMLDivElement;
let root: Root | undefined;
let clock: number;
let frames: Map<number, FrameRequestCallback>;
let reduced: boolean;
let hidden: boolean;
let systemChanged: () => void;
let seen: (isIntersecting: boolean) => void;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  Object.assign(fake, { works: true, drawn: [], colors: [], alive: 0 });
  clock = 0;
  frames = new Map();
  reduced = false;
  hidden = false;
  let id = 0;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(pretendPen as never);
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => (frames.set(++id, f), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
  vi.stubGlobal("matchMedia", () => ({
    get matches() { return reduced; },
    addEventListener: (_: string, f: () => void) => { systemChanged = f; },
  }));
  vi.stubGlobal("IntersectionObserver", class {
    constructor(f: (entries: unknown[]) => void) { seen = (isIntersecting) => f([{ isIntersecting }]); }
    observe() {}
    disconnect() {}
  });
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const COLORS = ["#112233", "#445566", "#778899"] as const;
async function render(active: boolean, more?: Partial<LoopProps>) {
  root ??= createRoot(host);
  await act(async () =>
    root?.render(<StrictMode><Loop active={active} colors={COLORS} {...more}><b>icon</b></Loop></StrictMode>),
  );
}
function play(ms: number, frame = 10) {
  for (let i = 0; i < Math.round(ms / frame); i++) {
    clock += frame;
    const due = [...frames.values()];
    frames.clear();
    for (const f of due) f(clock);
  }
}
const phase = () => fake.drawn.at(-1) ?? Number.NaN;
const layer = () => host.querySelector(".motion-loop-color") as HTMLElement;

test("still until work starts: no canvas and no frames", async () => {
  await render(false);
  assert.equal(fake.alive, 0);
  assert.equal(frames.size, 0);
});

test("speeds up, then keeps a steady pace of one round in 12 seconds", async () => {
  await render(false);
  await render(true);
  play(50);
  const early = phase();
  assert.ok(early > 0 && early < (50 / 12000) * 0.7, String(early));
  play(1000);
  const from = phase();
  play(1200);
  assert.ok(Math.abs(phase() - from - 0.1) < 0.001, String(phase() - from));
});

test("the pace is the same at 60 Hz and 120 Hz", async () => {
  await render(true);
  play(1000, 1000 / 60);
  const slow = phase();
  await act(async () => root?.unmount());
  root = undefined;
  await render(true);
  play(1000, 1000 / 120);
  assert.ok(Math.abs(phase() - slow) < 1e-6);
});

test("slows to still, stops drawing, and keeps its colors", async () => {
  await render(true);
  play(1000);
  const from = phase();
  await render(false);
  play(400);
  const end = phase();
  assert.ok(end > from && end - from < 280 / 12000);
  assert.equal(frames.size, 0);
  assert.ok(layer().querySelector("canvas"));
  await render(true);
  play(10);
  assert.ok(phase() - end < 0.001);
});

test("paused is the same as not active", async () => {
  await render(true);
  play(500);
  await render(true, { paused: true });
  play(400);
  assert.equal(frames.size, 0);
  assert.equal(host.querySelector(".motion-loop")?.getAttribute("data-running"), "false");
});

for (const [name, away, back] of [
  ["off screen", () => seen(false), () => seen(true)],
  ["in a hidden tab",
    () => { hidden = true; document.dispatchEvent(new Event("visibilitychange")); },
    () => { hidden = false; document.dispatchEvent(new Event("visibilitychange")); }],
] as const) {
  test(`${name}: stops drawing, and goes on later with no jump`, async () => {
    await render(true);
    play(500);
    const from = phase();
    away();
    assert.equal(frames.size, 0);
    clock += 60_000;
    back();
    play(10);
    assert.ok(phase() - from < 0.0015, String(phase() - from));
  });
}

test("reduced motion: one still picture and no canvas, also when switched on later", async () => {
  reduced = true;
  await render(true);
  assert.equal(fake.alive, 0);
  reduced = false;
  await render(false);
  await render(true);
  assert.equal(fake.alive, 1);
  reduced = true;
  systemChanged();
  assert.equal(fake.alive, 0);
  assert.equal(frames.size, 0);
});

test("the in-app reduced-motion setting works from the start, and while work goes on", async () => {
  host.dataset.reducedMotion = "true";
  await render(true);
  assert.equal(fake.alive, 0);
  await act(async () => { host.dataset.reducedMotion = "false"; });
  assert.equal(fake.alive, 1);
  play(500);
  await act(async () => { host.dataset.reducedMotion = "true"; });
  assert.equal(fake.alive, 0);
  assert.equal(frames.size, 0);
  await render(false);
  await act(async () => { host.dataset.reducedMotion = "false"; });
  assert.equal(fake.alive, 0); // No work, so nothing to show.
});

function slowBy(value: string) {
  const native = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
    const style = native(element);
    vi.spyOn(style, "getPropertyValue").mockImplementation(() => value);
    return style;
  });
}

test("--motion-time-scale: 10 is ten times slower along the same path", async () => {
  await render(true);
  play(1000);
  const normal = phase();
  await act(async () => root?.unmount());
  root = undefined;
  slowBy("10");
  await render(true);
  play(10_000);
  assert.ok(Math.abs(phase() - normal) < 1e-6, `${phase()} ${normal}`);
});

test("--motion-time-scale: 0 never moves", async () => {
  slowBy("0");
  await render(true);
  assert.equal(fake.alive, 0);
  assert.equal(frames.size, 0);
});

test("without WebGL, or after a lost context, the CSS version takes over", async () => {
  fake.works = false;
  await render(true);
  assert.equal(layer().hasAttribute("data-webgl"), false);
  await render(false);
  fake.works = true;
  await render(true);
  assert.ok(layer().hasAttribute("data-webgl"));
  fake.lose();
  assert.equal(layer().hasAttribute("data-webgl"), false);
  assert.equal(layer().querySelector("canvas"), null);
  assert.equal(frames.size, 0);
});

test("new colors show at once and do not restart the drift", async () => {
  await render(true);
  play(500);
  const from = phase();
  await render(true, { colors: ["red", "#fff", "oklch(0.5 0 0)"] });
  assert.equal(shown(), "255 0 0, 255 255 255, 99 99 99");
  assert.equal(phase(), from);
  assert.equal(fake.alive, 1);
});

test("any CSS color works, and the CSS picture gets the same ones as WebGL", async () => {
  host.style.setProperty("--brand", "red");
  await render(true, { colors: ["var(--brand)", "#fff", "oklch(0.5 0 0)"] });
  assert.equal(shown(), "255 0 0, 255 255 255, 99 99 99");
  assert.equal(drawnInCss(), shown());
});

test("a color it cannot read becomes gray, in both, and the rest stay right", async () => {
  await render(true, { colors: ["#ggg", "var(--missing)", "red"] });
  assert.equal(shown(), "128 128 128, 128 128 128, 255 0 0");
  assert.equal(drawnInCss(), shown());
});

test("currentcolor is the text color, and follows it", async () => {
  host.style.color = "rgb(255, 0, 0)";
  await render(true, { colors: ["currentcolor", "currentColor", "#fff"] });
  assert.equal(shown(), "255 0 0, 255 0 0, 255 255 255");
  host.style.color = "rgb(17, 34, 51)";
  themeChanged("color");
  assert.equal(shown(), "17 34 51, 17 34 51, 255 255 255");
});

const themeChanged = (propertyName: string) => {
  const event = new Event("transitionrun", { bubbles: true });
  layer().dispatchEvent(Object.assign(event, { propertyName }));
};

test("a new theme shows at once, does not restart the drift, and also counts at rest", async () => {
  host.style.setProperty("--brand", "red");
  await render(true, { colors: ["var(--brand)", "#fff", "#fff"] });
  play(500);
  const from = phase();
  host.style.setProperty("--brand", "#112233");
  themeChanged("opacity"); // The canvas fades in. That is not news about a color.
  assert.match(shown() ?? "", /^255 0 0/);
  themeChanged("--loop-color-1");
  assert.match(shown() ?? "", /^17 34 51/);
  assert.equal(phase(), from);
  assert.equal(fake.alive, 1);

  await render(false, { colors: ["var(--brand)", "#fff", "#fff"] });
  play(400);
  host.style.setProperty("--brand", "red");
  themeChanged("--loop-color-1");
  assert.match(shown() ?? "", /^255 0 0/);
  assert.equal(drawnInCss(), shown());
});

test("reduced motion: the still picture has the same colors and follows the theme", async () => {
  host.dataset.reducedMotion = "true";
  host.style.setProperty("--brand", "red");
  await render(true, { colors: ["var(--brand)", "#fff", "#nope"] });
  assert.equal(fake.alive, 0);
  assert.equal(drawnInCss(), "255 0 0, 255 255 255, 128 128 128");
  host.style.setProperty("--brand", "#112233");
  themeChanged("--loop-color-1");
  assert.match(drawnInCss(), /^17 34 51/);
});

test("the browser tells about every color, also when a page switches transitions off", () => {
  const layerRule = css.match(/\n\.motion-loop-color \{([^}]*)\}/)?.[1] ?? "";
  for (const n of [1, 2, 3]) {
    assert.match(css, new RegExp(`@property --loop-color-${n} \\{\\s*syntax: "<color>";`));
    assert.match(layerRule, new RegExp(`--loop-color-${n} var\\([\\w-]+\\) step-start`));
  }
  assert.match(layerRule, /step-start !important;/);
});

test("frees everything when removed", async () => {
  await render(true);
  play(50);
  await act(async () => root?.unmount());
  root = undefined;
  assert.equal(fake.alive, 0);
  assert.equal(frames.size, 0);
});

test("renders on the server and hydrates in Strict Mode with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = <StrictMode><Loop active colors={COLORS}><b>icon</b></Loop></StrictMode>;
  const html = renderToString(app);
  assert.ok(!html.includes("<canvas"));
  assert.match(html, /aria-hidden="true"/);
  host.innerHTML = html;
  await act(async () => { root = hydrateRoot(host, app); });
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS takes every time and curve from the tokens", () => {
  for (const [, value] of css.matchAll(/(?:transition|animation):\s*([^;]+);/g)) {
    const plain = (value ?? "").replace(/var\(--[\w-]+\)|--loop-color-\d/g, "");
    assert.doesNotMatch(plain, /\d|cubic-bezier|\bease/, value);
  }
  for (const name of new Set(css.match(/--motion-[\w-]+/g))) {
    assert.ok(tokens.includes(`${name}:`), `${name} is missing`);
  }
});

test("the shader turns by whole rounds, so the loop has no seam", () => {
  const code = driftFragment.replace(/\/\/.*/g, "");
  const factors = [...code.matchAll(/turn \* ([\d.]+)/g)].map((m) => Number(m[1]));
  assert.ok(factors.every(Number.isInteger));
  assert.equal(code.match(/u_phase/g)?.length, 2); // Declared, and read once.
});

test("the in-app reduced-motion setting has the same rules as the system setting", () => {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  const system = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  const inApp = css.slice(css.indexOf("\n}", start) + 2);
  const flat = (text: string) => text.replace(/\s+/g, " ").trim();
  assert.ok(flat(system).length > 0);
  assert.equal(flat(inApp).replaceAll('[data-reduced-motion="true"] ', ""), flat(system));
});
