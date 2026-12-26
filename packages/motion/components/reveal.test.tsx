// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { dustFragment, dustVertex } from "../webgl/dust.shaders.ts";
import { Reveal, type RevealProps } from "./reveal.tsx";

const fake = vi.hoisted(() => ({
  works: true,
  drawn: [] as number[],
  made: 0,
  destroyed: 0,
  lose: () => {},
}));
vi.mock("../webgl/dust.ts", () => ({
  createDust: (_p: unknown, _w: number, _h: number, _f: string, onLost: () => void) => {
    if (!fake.works) return null;
    fake.made++;
    fake.lose = onLost;
    const canvas = document.createElement("canvas");
    return {
      canvas,
      draw: (progress: number) => fake.drawn.push(progress),
      destroy: () => { fake.destroyed++; canvas.remove(); },
    };
  },
}));

const read = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("reveal.css");
const tokens = read("../tokens.css");

let host: HTMLDivElement;
let root: Root | undefined;
let clock: number;
let frames: Map<number, FrameRequestCallback>;
let reduced: boolean;
let loaded: boolean;
let size: number;
let sizeChanged: () => void;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
  Object.assign(fake, { works: true, drawn: [], made: 0, destroyed: 0 });
  clock = 0;
  frames = new Map();
  reduced = false;
  loaded = true;
  size = 100;
  let id = 0;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => (frames.set(++id, f), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
  vi.stubGlobal("ResizeObserver", class {
    constructor(f: () => void) { sizeChanged = f; }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockImplementation(() => loaded);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    () => ({ top: 0, left: 0, bottom: size, right: size, width: size, height: size }) as DOMRect,
  );
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type Transition = RevealProps["transition"];
const dustProps = (revealed: boolean, transition?: Transition): RevealProps =>
  ({ variant: "dust", src: "/logo.png", alt: "Logo", revealed, transition, children: <button type="button">Go</button> });
const wipeProps = (revealed: boolean): RevealProps =>
  ({ variant: "wipe", from: <i>old</i>, revealed, origin: { x: 0.2, y: 0.9 }, children: <b>new</b> });

async function render(props: RevealProps) {
  root ??= createRoot(host);
  await act(async () => root?.render(<StrictMode><Reveal {...props} /></StrictMode>));
}
function play(ms: number) {
  for (let t = 0; t < ms; t += 10) {
    clock += 10;
    const due = [...frames.values()];
    frames.clear();
    for (const f of due) f(clock);
  }
}
function slowBy(value: string) {
  const native = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
    const style = native(element);
    vi.spyOn(style, "getPropertyValue").mockImplementation(() => value);
    return style;
  });
}
const cover = () => host.querySelector(".motion-reveal-cover") as HTMLElement;
const last = () => fake.drawn.at(-1) ?? Number.NaN;

test("wipe: both scenes stay, only the shown one can be used, and it starts at the origin", async () => {
  await render(wipeProps(false));
  const fresh = host.querySelector(".motion-reveal-new");
  assert.ok(fresh?.hasAttribute("inert"));
  assert.match(host.innerHTML, /--reveal-x:\s*0\.2;\s*--reveal-y:\s*0\.9/);
  await render(wipeProps(true));
  assert.equal(host.querySelector(".motion-reveal-new"), fresh);
  assert.equal(fresh?.hasAttribute("inert"), false);
  assert.ok(host.querySelector(".motion-reveal-old")?.hasAttribute("inert"));
});

test("dust: no canvas before it starts, and no canvas after it ends", async () => {
  await render(dustProps(false));
  assert.equal(fake.made, 0);
  await render(dustProps(true));
  assert.equal(fake.drawn[0], 0); // The whole picture first, so nothing seems to change.
  assert.ok(cover().querySelector("canvas"));
  assert.equal(cover().dataset.dust, "canvas");
  play(100);
  assert.ok(Math.abs(last() - 0.81) < 0.02, String(last()));
  play(200);
  assert.equal(cover().dataset.dust, "gone");
  assert.equal(cover().querySelector("canvas"), null);
  assert.equal(fake.destroyed, 1);
  assert.equal(frames.size, 0);
});

test("dust: turned back midway, the same grains come back together", async () => {
  await render(dustProps(false));
  await render(dustProps(true));
  play(60);
  const before = last();
  await render(dustProps(false));
  play(10);
  assert.ok(last() < before && last() > before * 0.7);
  play(400);
  assert.equal(fake.made, 1);
  assert.equal(cover().dataset.dust, undefined);
  assert.equal(cover().querySelector("canvas"), null);
});

test("dust: hidden again later, it starts from nothing and builds the picture", async () => {
  await render(dustProps(true));
  await render(dustProps(false));
  assert.equal(fake.drawn[0], 1);
  play(400);
  assert.ok(last() < 0.05);
  assert.equal(cover().dataset.dust, undefined);
});

for (const [name, setUp] of [
  ["WebGL does not work", () => { fake.works = false; }],
  ["the picture has not loaded", () => { loaded = false; }],
  ["reduced motion", () => { reduced = true; }],
  ["the in-app reduced-motion setting", () => { host.dataset.reducedMotion = "true"; }],
  ["--motion-time-scale is 0", () => { slowBy("0"); }],
] as const) {
  test(`dust: ${name}, so the CSS fade is in charge`, async () => {
    setUp();
    await render(dustProps(false));
    await render(dustProps(true));
    assert.equal(fake.made, 0);
    assert.equal(cover().dataset.dust, undefined);
    assert.equal(frames.size, 0);
  });
}

test("dust: a lost context hands over to the CSS fade, from what is left", async () => {
  await render(dustProps(false));
  await render(dustProps(true));
  play(60);
  let start = "";
  let seen = "";
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get(this: HTMLElement) { start = this.style.opacity; seen = this.style.visibility; return 0; },
  });
  const left = 1 - last();
  fake.lose();
  Reflect.deleteProperty(HTMLElement.prototype, "offsetWidth");
  assert.ok(Math.abs(Number(start) - left) < 0.01);
  assert.equal(seen, "visible");
  assert.equal(cover().getAttribute("style") || "", "");
  assert.equal(cover().dataset.dust, undefined);
  assert.equal(frames.size, 0);
});

test("dust: a new size jumps to the end, the first report does not", async () => {
  await render(dustProps(false));
  await render(dustProps(true));
  sizeChanged();
  assert.equal(cover().dataset.dust, "canvas");
  size = 200;
  sizeChanged();
  assert.equal(cover().dataset.dust, "gone");
  assert.equal(frames.size, 0);
});

test("dust: from rest with no transition, it makes no canvas", async () => {
  await render(dustProps(false));
  await render(dustProps(true, "none"));
  assert.equal(fake.made, 0);
  assert.equal(frames.size, 0);
});

test("dust: frees everything when removed midway", async () => {
  await render(dustProps(false));
  await render(dustProps(true));
  play(50);
  await act(async () => root?.unmount());
  root = undefined;
  assert.equal(fake.destroyed, fake.made);
  assert.equal(frames.size, 0);
});

test("renders on the server and hydrates in Strict Mode with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = <StrictMode><Reveal {...dustProps(false)} /><Reveal {...wipeProps(true)} /></StrictMode>;
  const html = renderToString(app);
  assert.match(html, /<img[^>]*alt="Logo"/);
  assert.ok(!html.includes("<canvas"));
  host.innerHTML = html;
  await act(async () => { root = hydrateRoot(host, app); });
  assert.equal(fake.made, 0);
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS takes every time, curve and blur from the tokens", () => {
  for (const [, value] of css.matchAll(/transition:\s*([^;]+);/g)) {
    const plain = (value ?? "").replace(/var\(--[\w-]+\)/g, "").replace(/\b0s\b/g, "");
    assert.doesNotMatch(plain, /\d|cubic-bezier|\bease|\blinear/, value);
    for (const part of plain.split(",")) {
      assert.match(part.trim(), /^(--reveal-open|opacity|filter|visibility|none)/);
    }
  }
  assert.doesNotMatch(css, /blur\(\d/);
  for (const name of new Set(css.match(/--motion-[\w-]+/g))) {
    assert.ok(tokens.includes(`${name}:`), `${name} is missing`);
  }
});

test("a new origin never slides, because the CSS does not move clip-path itself", () => {
  assert.doesNotMatch(css, /transition:[^;]*clip-path/);
});

test("the shaders are WebGL2, and hold no clock of their own", () => {
  for (const shader of [dustVertex, dustFragment]) {
    assert.ok(shader.startsWith("#version 300 es"));
    assert.doesNotMatch(shader, /u_time/);
  }
});

test("dust: plays slower with --motion-time-scale, along the same path", async () => {
  slowBy("10");
  await render(dustProps(false));
  await render(dustProps(true));
  play(1000);
  assert.ok(Math.abs(last() - 0.81) < 0.02, String(last()));
  assert.equal(cover().dataset.dust, "canvas");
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

/** jsdom runs no transitions, so these tests say which elements are moving. */
const setMoving = (selector: string, ms: number | null) => {
  const element = host.querySelector(selector);
  assert.ok(element);
  element.getAnimations = () =>
    (ms === null ? [] : [{ effect: { getComputedTiming: () => ({ duration: ms }) } }]) as unknown as Animation[];
};
const isCut = (selector: string) =>
  getComputedStyle(host.querySelector(selector) as Element).transition === "none";
const NEW = ".motion-reveal-new";
const OLD = ".motion-reveal-old";
const COVER = ".motion-reveal-cover";
function useCss(inApp: boolean) {
  host.dataset.reducedMotion = String(inApp);
  const sheet = document.createElement("style");
  sheet.textContent = css;
  document.head.append(sheet);
  return () => sheet.remove();
}
const originNow = () => {
  const style = (host.querySelector(".motion-reveal") as HTMLElement).style;
  return style.getPropertyValue("--reveal-held-x") || style.getPropertyValue("--reveal-x");
};

for (const [name, inApp, part] of [["normal motion", false, NEW], ["reduced motion", true, OLD]] as const) {
  test(`wipe, ${name}: "none" midway turns back, both ways. At rest it is instant.`, async () => {
    const removeCss = useCss(inApp);
    await render(wipeProps(false));
    await render(wipeProps(true));
    setMoving(part, 280);
    await render({ ...wipeProps(false), transition: "none" });
    assert.equal(isCut(part), false);
    await render({ ...wipeProps(true), transition: "none" });
    assert.equal(isCut(part), false);
    setMoving(part, null);
    await render({ ...wipeProps(false), transition: "none" });
    assert.equal(isCut(part), true);
    removeCss();
  });

  test(`dust fade, ${name}: "none" midway turns back. At rest it is instant.`, async () => {
    const removeCss = useCss(inApp);
    fake.works = false;
    await render(dustProps(false));
    await render(dustProps(true));
    setMoving(COVER, 220);
    await render(dustProps(false, "none"));
    assert.equal(isCut(COVER), false);
    setMoving(COVER, null);
    await render(dustProps(true, "none"));
    assert.equal(isCut(COVER), true);
    removeCss();
  });
}

test("wipe: a new origin waits until the circle is at rest", async () => {
  await render(wipeProps(false));
  await render(wipeProps(true));
  setMoving(NEW, 280);
  const other = { origin: { x: 0.8, y: 0.1 } };
  await render({ ...wipeProps(true), ...other } as RevealProps);
  assert.equal(originNow(), "0.2"); // Only the origin changed.
  await render({ ...wipeProps(false), ...other } as RevealProps);
  assert.equal(originNow(), "0.2");
  await render({ ...wipeProps(true), origin: { x: 0.6, y: 0.6 } } as RevealProps);
  assert.equal(originNow(), "0.2");
  setMoving(NEW, null);
  await render({ ...wipeProps(false), ...other } as RevealProps);
  assert.equal(originNow(), "0.8");
});

test("wipe: the CSS uses the held origin first", () => {
  assert.match(css, /var\(--reveal-held-x, var\(--reveal-x\)\)/);
  assert.match(css, /var\(--reveal-held-y, var\(--reveal-y\)\)/);
});

test("dust: \"none\" midway brings the same grains back together. At rest it is instant.", async () => {
  await render(dustProps(false));
  await render(dustProps(true));
  play(60);
  const before = last();
  await render(dustProps(false, "none"));
  play(10);
  assert.equal(fake.destroyed, 0);
  assert.ok(last() < before && last() > before * 0.7, `${before} ${last()}`);
  play(400);
  assert.equal(cover().dataset.dust, undefined);
  await render(dustProps(true, "none"));
  assert.equal(fake.made, 1);
  assert.equal(frames.size, 0);
});

test("dust: reduced motion switched on midway fades what is left", async () => {
  const removeCss = useCss(false);
  await render(dustProps(false));
  await render(dustProps(true));
  play(60);
  const left = 1 - last();
  let start = "";
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get(this: HTMLElement) { start = this.style.opacity || start; return 0; },
  });
  host.dataset.reducedMotion = "true";
  await render(dustProps(false, "none"));
  Reflect.deleteProperty(HTMLElement.prototype, "offsetWidth");
  assert.ok(Math.abs(Number(start) - left) < 0.01, `${start} ${left}`);
  assert.equal(fake.made - fake.destroyed, 0);
  assert.equal(isCut(COVER), false);
  removeCss();
});

test("dust: midway through the CSS fade, no canvas starts on top of it", async () => {
  fake.works = false;
  await render(dustProps(false));
  await render(dustProps(true));
  setMoving(COVER, 220);
  fake.works = true;
  await render(dustProps(false));
  assert.equal(fake.made, 0);
  setMoving(COVER, null);
  await render(dustProps(true));
  assert.equal(fake.made, 1);
});
