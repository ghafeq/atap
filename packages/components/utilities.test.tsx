// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Checkbox } from "./choice/checkbox.tsx";
import { RadioGroup } from "./choice/radio-group.tsx";
import { Loader } from "./loader/loader.tsx";
import { NumberInput } from "./text-input/number-input.tsx";
import { ToggleSwitch } from "./toggle-switch/toggle-switch.tsx";
import { ProgressBar } from "./progress-bar/progress-bar.tsx";
import { SkeletonAvatar } from "./skeleton/skeleton-avatar.tsx";
import { SkeletonBox } from "./skeleton/skeleton-box.tsx";
import { SkeletonGroup } from "./skeleton/skeleton-group.tsx";
import { SkeletonText } from "./skeleton/skeleton-text.tsx";
import type { Status } from "./shared/status.ts";

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file), "utf8");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let page: HTMLElement;
let root: Root;
beforeEach(() => {
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
});
const show = (element: ReactElement) => act(() => root.render(element));
const find = (selector: string) => {
  const found = page.querySelector<HTMLElement>(selector);
  assert.ok(found, selector);
  return found;
};

test("a Loader takes its line from the icon classes, and always has words", () => {
  show(<Loader label="Loading plans" />);
  find(".icon.icon-large[aria-hidden=true]");
  assert.equal(page.querySelector("[stroke-width]"), null);
  assert.doesNotMatch(read("loader/loader.css"), /stroke-width/);
  assert.equal(find(".loader").textContent, "Loading plans");
  show(<Loader label="Loading plans" size="medium" labelHidden />);
  assert.equal(find(".visually-hidden").textContent, "Loading plans");
  assert.equal(page.querySelector(".icon-large"), null);
});

test("a Loader that ended keeps its mark, and says how it ended", () => {
  const load = (status?: Status) => <Loader label="Loading plans" status={status} statusLabel={`Plans: ${status}`} />;
  show(load());
  const mark = find(".loader-mark:not([data-status])");
  for (const status of ["success", "warning", "danger"] as const) {
    show(load(status));
    assert.equal(find(`.loader-mark[data-status=${status}]`), mark);
    assert.equal(find(".flow-word:not([data-off])").textContent, `Plans: ${status}`);
  }
  assert.equal(page.querySelectorAll(".flow-word").length, 2);
});

test("each mark has holes of its own, so two on a page never share one", () => {
  show(<><Loader label="A" status="success" statusLabel="A" /><Loader label="B" status="danger" statusLabel="B" /></>);
  const holes = [...page.querySelectorAll("mask")].map((mask) => `url(#${mask.id})`);
  assert.equal(new Set(holes).size, 2);
  assert.deepEqual([...page.querySelectorAll(".loader-result > g")].map((shape) => shape.getAttribute("mask")), holes);
});

test("placeholders are hidden from screen readers, and numbers become rem", () => {
  show(<SkeletonBox width={200} height="50%" radius="container" />);
  const { style, dataset } = find(".skeleton[aria-hidden=true]");
  assert.deepEqual([style.width, style.height, dataset.radius], ["12.5rem", "50%", "container"]);
  show(<SkeletonAvatar square />);
  assert.deepEqual([find(".skeleton").style.width, find(".skeleton").dataset.radius], ["1.25rem", "detail"]);
  show(<SkeletonAvatar size={40} />);
  assert.deepEqual([find(".skeleton").style.height, find(".skeleton").dataset.radius], ["2.5rem", "round"]);
});

test("text placeholders use a real text style, one bar for each line", () => {
  show(<SkeletonText size="heading-large" lines={3} />);
  assert.equal(find(".font-heading-large[aria-hidden=true]").children.length, 3);
  const styles = read("../typography/styles.css");
  for (const name of ["heading-xlarge", "heading-large", "heading-medium", "heading-small", "body-large", "body", "body-small", "value-large", "value"]) assert.ok(styles.includes(`.font-${name} {`), name);
});

test("a group announces once, in a region that stays, and fades in only content that was waited for", () => {
  const group = (loading: boolean) => <SkeletonGroup loading={loading} label="Loading plans" skeleton={<SkeletonText />}><p>Plans</p></SkeletonGroup>;
  show(group(false));
  assert.equal(page.querySelector("[data-arrives], .skeleton"), null);
  const region = find("[role=status]");
  show(group(true));
  assert.equal(region.textContent, "Loading plans");
  assert.equal(page.querySelector("p"), null);
  show(group(false));
  assert.equal(find("[role=status]"), region);
  assert.equal(region.textContent, "");
  assert.equal(find("[data-arrives]").textContent, "Plans");
  find("[data-leaves][inert] .skeleton");
});

test("a group sweeps unless told otherwise, and the CSS knows every type that moves", () => {
  const css = read("skeleton/skeleton.css");
  const group = (type?: "sweep" | "breathe" | "still") => <SkeletonGroup loading label={null} type={type} skeleton={<SkeletonText />}>Plans</SkeletonGroup>;
  show(group());
  assert.equal(find(".skeleton-group").dataset.type, "sweep");
  show(group("still"));
  assert.equal(find(".skeleton-group").dataset.type, "still");
  for (const type of ["sweep", "breathe"]) assert.ok(css.includes(`.skeleton-group[data-type="${type}"] > .skeleton-group-placeholders::after {`), type);
  assert.doesNotMatch(css, /data-type="still"/);
});

test("a progress bar stays between 0 and 1, and says its value", () => {
  for (const [value, now, words] of [[0.3, "0.3", "30%"], [-1, "0", "0%"], [7, "1", "100%"], [Number.NaN, "0", "0%"], [0.999, "0.999", "99%"]] as const) {
    show(<ProgressBar aria-label="Uploading" value={value} />);
    const bar = find("[role=progressbar]");
    assert.deepEqual([bar.getAttribute("aria-valuenow"), bar.getAttribute("aria-valuetext")], [now, words]);
  }
  show(<ProgressBar aria-label="Uploading" value={0.5} valueText="5 of 10 files" />);
  assert.equal(find("[role=progressbar]").getAttribute("aria-valuetext"), "5 of 10 files");
});

test("an indeterminate bar never says a number, and stops only while its work is paused", () => {
  const state = () => {
    const bar = find("[role=progressbar]");
    return [bar.getAttribute("aria-valuenow"), bar.getAttribute("aria-valuetext"), "indeterminate" in bar.dataset, "paused" in bar.dataset];
  };
  show(<ProgressBar aria-label="Syncing" indeterminate />);
  assert.deepEqual(state(), [null, null, true, false]);
  const fill = find(".progress-bar-fill");
  show(<ProgressBar aria-label="Syncing" indeterminate paused valueText="Paused" />);
  assert.deepEqual(state(), [null, "Paused", true, true]);
  show(<ProgressBar aria-label="Syncing" value={1} paused />);
  assert.deepEqual(state(), ["1", "100%", false, false]);
  assert.equal(find(".progress-bar-fill"), fill, "it is one object, so it can flow");
});

test("in a checkbox, a radio, a switch and a stepper, only the control bounces, not its words", () => {
  show(<><Checkbox label="Terms" /><RadioGroup label="Plan" name="plan" options={[{ value: "a", label: "Basic" }]} /><ToggleSwitch label="Reminders" /><NumberInput label="Travellers" /></>);
  const parts = [...page.querySelectorAll(".press-row")].map((row) => [...row.querySelectorAll(".press-part")]);
  assert.deepEqual(parts.map((found) => found.length), [1, 1, 1, 1, 1]);
  for (const [part] of parts) assert.equal(part?.textContent, "");
  assert.ok(read("shared/press.css").includes('.press-row:active:not(:disabled, [aria-disabled="true"], :has(a:active, input:is(:disabled, [aria-disabled="true"]))) .press-part {'));
});

test("only a control that works reacts to a press, and it keeps its place while it is small", () => {
  const css = read("shared/press.css");
  const active = css.match(/^\.press:active.*\{$/gm) ?? [];
  assert.equal(active.length, 2);
  for (const rule of active) assert.ok(rule.includes(':not(:disabled, [aria-disabled="true"])'), rule);
  // Every other transition on a button must carry the bounce, or it snaps back.
  const button = read("button/button.css");
  for (const [rule] of button.matchAll(/\.button:is[^{}]*\{[^}]*transition:[^}]*\}/g)) assert.ok(rule.includes("var(--press-motion)"), rule);
});

for (const file of ["shared/flow.css", "shared/press.css", "shared/fold.css", "shared/turn.css", "shared/draw.css", "shared/swap.css", "shared/arrive.css", "loader/loader.css", "skeleton/skeleton.css", "progress-bar/progress-bar.css"]) {
  test(`${file} only uses tokens that exist, and no raw colours or sizes`, () => {
    const css = read(file).replace(/\/\*[^]*?\*\//g, "");
    const tokens = ["color", "typography", "spacing", "sizing", "shape", "border", "motion", "elevation"].map((name) => read(`../${name}/tokens.css`)).join("") + ["status", "swap", "draw"].map((name) => read(`shared/${name}.css`)).join("");
    for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
      if (name === "--progress-left" || name === "--skeleton-surface") continue; // Set by the component, or by the product.
      assert.ok(name && (/^--(progress-|press-|veil|sweep-|fold-|turn-|arrive-)/.test(name) ? css : tokens).includes(`${name}:`), name);
      assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
    }
    assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
  });
}

/** Never called. `npm run typecheck` fails if one of these is allowed. */
export function notAllowed() {
  return [
    // @ts-expect-error a bar has a value, or says that nobody knows it
    <ProgressBar key="bar" aria-label="Uploading" />,
    // @ts-expect-error a loader always has words
    <Loader />,
    // @ts-expect-error the words change when it ended
    <Loader label="Loading" status="success" />,
    // @ts-expect-error a progress bar needs a name
    <ProgressBar value={0.5} />,
    // @ts-expect-error on a strong colour, a status is too weak to see
    <ProgressBar key="inverse" aria-label="Uploading" value={0.5} variant="inverse" status="danger" />,
    // @ts-expect-error not a size from the scale
    <SkeletonAvatar size={37} />,
    // @ts-expect-error one of our text styles
    <SkeletonText size="titleLarge" />,
  ];
}
