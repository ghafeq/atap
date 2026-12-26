// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, StrictMode } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, test, vi } from "vitest";
import { Pop, type PopProps } from "./pop.tsx";

const read = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = read("pop.css");
const tokens = read("../tokens.css");

let host: HTMLDivElement;
let root: Root | undefined;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement("div"));
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  host.remove();
  vi.restoreAllMocks();
});

function render(props: PopProps) {
  root ??= createRoot(host);
  act(() => root?.render(<StrictMode><Pop {...props} /></StrictMode>));
  const group = host.querySelector<HTMLElement>(".motion-pop");
  assert.ok(group);
  const items = [...group.querySelectorAll<HTMLElement>(".motion-pop-item")];
  return { group, items };
}

const three = [<i key="a">a</i>, <i key="b">b</i>, <i key="c">c</i>];

test("shows the state it is given", () => {
  assert.equal(render({ shown: false, children: three }).group.dataset.shown, "false");
  assert.equal(render({ shown: true, children: three }).group.dataset.shown, "true");
});

test("staggers by default, and passes on the other transitions", () => {
  assert.equal(render({ shown: true, children: three }).group.dataset.transition, "stagger");
  assert.equal(
    render({ shown: true, transition: "none", children: three }).group.dataset.transition,
    "none",
  );
});

test("keeps the same elements when the state changes, so CSS can turn back midway", () => {
  const before = render({ shown: true, children: three }).items;
  const after = render({ shown: false, children: three }).items;
  assert.equal(after.length, 3);
  after.forEach((item, i) => assert.equal(item, before[i]));
});

test("keeps the other items when one is added at the front", () => {
  const before = render({ shown: true, children: three }).items;
  const after = render({ shown: true, children: [<i key="new">new</i>, ...three] }).items;
  assert.equal(after[1], before[0]);
  assert.equal(after[3], before[2]);
});

test("numbers the items and skips empty children", () => {
  const { items } = render({ shown: true, children: [null, <i key="a" />, false, <i key="b" />] });
  assert.deepEqual(items.map((i) => i.style.getPropertyValue("--pop-index")), ["0", "1"]);
});

test("spread starts every item at the center of the row", () => {
  const { items } = render({ shown: true, layout: "spread", itemGap: 40, children: three });
  assert.deepEqual(
    items.map((i) => i.style.getPropertyValue("--pop-from")),
    ["40px", "0px", "-40px"],
  );
});

test("in-place items do not travel", () => {
  const { items } = render({ shown: true, children: three });
  for (const item of items) assert.equal(parseFloat(item.style.getPropertyValue("--pop-from")), 0);
});

test("renders on the server and hydrates in Strict Mode with no warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const app = <StrictMode><Pop shown layout="spread" itemGap={40}>{three}</Pop></StrictMode>;
  host.innerHTML = renderToString(app);
  assert.match(host.innerHTML, /data-shown="true"/);
  const serverItem = host.querySelector(".motion-pop-item");
  await act(async () => { root = hydrateRoot(host, app); });
  assert.equal(host.querySelector(".motion-pop-item"), serverItem);
  assert.equal(error.mock.calls.length, 0);
});

test("the CSS takes every time, curve and scale from the tokens", () => {
  const withoutTokens = css.replace(/var\(--[\w-]+\)/g, "");
  assert.doesNotMatch(withoutTokens, /cubic-bezier|\bease|\blinear/);
  const times = [...css.matchAll(/\b(\d*\.?\d+)m?s\b/g)].map((m) => Number(m[1]));
  assert.ok(times.every((time) => time === 0), `raw times: ${times}`);
  const scales = [...css.matchAll(/^\s*scale:\s*([^;]+);/gm)].map((m) => m[1]);
  assert.deepEqual(new Set(scales), new Set(["1", "var(--motion-scale-pop)"]));
});

test("every token the CSS uses exists", () => {
  const used = new Set(css.match(/--motion-[\w-]+/g));
  assert.ok(used.size > 0);
  for (const name of used) assert.ok(tokens.includes(`${name}:`), `${name} is missing`);
});

test("the CSS moves only the properties the spec lists", () => {
  const moved = [...css.matchAll(/transition-property:\s*([^;]+);/g)]
    .flatMap((m) => (m[1] ?? "").split(",").map((p) => p.trim()));
  assert.deepEqual(new Set(moved), new Set(["opacity", "scale", "translate", "visibility"]));
});

test("the CSS avoids :dir(), which Next.js rewrites", () => {
  assert.doesNotMatch(css, /:dir\(/);
});

test("reduced motion stops the travel, from the system or from a parent, in both directions", () => {
  const rtl = css.indexOf('.motion-pop:is([dir="rtl"]');
  const media = css.indexOf("@media (prefers-reduced-motion: reduce)");
  const attribute = css.indexOf('[data-reduced-motion="true"] .motion-pop {');
  assert.ok(rtl > 0 && media > rtl && attribute > media);
  assert.match(css.slice(media, attribute), /--pop-travel: 0;/);
  assert.match(css.slice(attribute), /--pop-travel: 0;/);
});

/** jsdom runs no transitions, so these tests say which elements are moving. */
function moving(elements: Element[], ms = 180) {
  for (const element of elements) {
    element.getAnimations = () =>
      [{ effect: { getComputedTiming: () => ({ duration: ms }) } }] as unknown as Animation[];
  }
}
const atRest = (elements: Element[]) => {
  for (const element of elements) element.getAnimations = () => [];
};
const staggerRule = /([^{}]+)\{\s*--pop-delay:\s*min\(/.exec(css)?.[1]?.trim() ?? "";
/** What the CSS gives an item in this state. */
const cssOf = (item: Element) => ({
  off: getComputedStyle(item).transition === "none",
  waits: item.matches(staggerRule),
});

for (const reduced of [false, true]) {
  const name = reduced ? "reduced motion" : "normal motion";
  const start = () => {
    host.dataset.reducedMotion = String(reduced);
    const sheet = host.appendChild(document.createElement("style"));
    sheet.textContent = css;
    host = host.appendChild(document.createElement("div"));
  };
  const end = () => { host = host.parentElement as HTMLDivElement; };

  test(`${name}: "none" midway turns back, and does not cut the motion off`, () => {
    start();
    const { items } = render({ shown: true, children: three });
    moving(items);
    render({ shown: false, transition: "none", children: three });
    for (const item of items) assert.equal(cssOf(item).off, false);
    end();
  });

  test(`${name}: "none" midway through the exit also turns back`, () => {
    start();
    const { items } = render({ shown: true, children: three });
    render({ shown: false, children: three });
    moving(items);
    render({ shown: true, transition: "none", children: three });
    for (const item of items) assert.equal(cssOf(item).off, false);
    end();
  });

  test(`${name}: shown again midway, no item waits for its turn`, () => {
    start();
    const { items } = render({ shown: true, children: three });
    assert.equal(cssOf(items[2] as Element).waits, true);
    render({ shown: false, children: three });
    moving(items.slice(0, 1)); // One is enough: the group continues together.
    render({ shown: true, transition: "stagger", children: three });
    for (const item of items) assert.equal(cssOf(item).waits, false);
    end();
  });

  test(`${name}: at rest, "none" is instant and the stagger is back`, () => {
    start();
    const { items } = render({ shown: true, children: three });
    moving(items);
    render({ shown: false, children: three });
    atRest(items);
    render({ shown: true, transition: "none", children: three });
    for (const item of items) assert.equal(cssOf(item).off, true);
    render({ shown: false, children: three });
    render({ shown: true, children: three });
    assert.equal(cssOf(items[2] as Element).waits, true);
    end();
  });
}

test("a new transition midway, with the same state, does not cut the motion off", () => {
  const sheet = host.appendChild(document.createElement("style"));
  sheet.textContent = css;
  const outer = host;
  host = host.appendChild(document.createElement("div"));
  const { items } = render({ shown: true, children: three });
  moving(items);
  render({ shown: true, transition: "none", children: three });
  for (const item of items) assert.equal(cssOf(item).off, false);
  host = outer;
});

test("waiting to be reset, with nothing to see, counts as rest", () => {
  const { group, items } = render({ shown: true, children: three });
  render({ shown: false, children: three });
  moving(items, 0);
  render({ shown: true, transition: "none", children: three });
  assert.equal(group.hasAttribute("data-interrupted"), false);
});
