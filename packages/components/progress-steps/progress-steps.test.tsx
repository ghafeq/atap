// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { ProgressSteps, type Step } from "./progress-steps.tsx";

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
const items = () => [...page.querySelectorAll<HTMLElement>("li")];
/** What a screen reader gets: without the parts it skips. */
const spoken = () => items().map((item) => {
  const copy = item.cloneNode(true) as HTMLElement;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return copy.textContent;
});

const STEPS: Step[] = [{ name: "Trip" }, { name: "Travellers", description: "Who is going" }, { name: "Cover" }];

test("it is a named list that says which step is current and which are done", () => {
  show(<ProgressSteps aria-label="Buy a policy" steps={STEPS} current={1} />);
  assert.equal(page.querySelector("nav")?.getAttribute("aria-label"), "Buy a policy");
  assert.deepEqual(items().map((item) => item.getAttribute("aria-current")), [null, "step", null]);
  assert.deepEqual(spoken(), ["Trip, Done", "Travellers, Who is going", "Cover"]);
});

test("when all is done, no step is current, and the short words say so", () => {
  show(<ProgressSteps aria-label="Buy" steps={STEPS} current={3} />);
  assert.equal(page.querySelector("[aria-current]"), null);
  assert.equal(page.querySelector(".steps-now")?.textContent, "All steps are done");
});

test("beside the page, a journey that is over folds into one line, and screen readers keep the list", () => {
  const nav = () => page.querySelector("nav");
  const at = (current: number, layout: "row" | "side", steps = STEPS) =>
    show(<ProgressSteps aria-label="Buy" steps={steps} current={current} layout={layout} finishedLabel="All done" finishedDescription="3 of 3 steps" onSelect={() => {}} />);
  at(2, "side");
  assert.equal(nav()?.dataset.folds, undefined);
  at(3, "side");
  assert.deepEqual([nav()?.dataset.folds, nav()?.dataset.way], ["true", "forward"]);
  assert.equal(page.querySelector(".steps-finished")?.textContent, "All done3 of 3 steps");
  assert.equal(page.querySelector(".steps-finished")?.getAttribute("aria-hidden"), "true");
  assert.deepEqual(spoken(), ["Trip, Done", "Travellers, Done, Who is going", "Cover, Done"]);
  assert.equal(page.querySelectorAll("button").length, 0, "nothing that nobody can see takes the focus");
  at(3, "row");
  assert.equal(nav()?.dataset.folds, undefined);
  at(3, "side", [{ name: "Trip", status: "danger", statusLabel: "Check the dates" }, ...STEPS.slice(1)]);
  assert.equal(nav()?.dataset.folds, undefined);
});

test("a status stands in the place of the description, in words", () => {
  show(<ProgressSteps aria-label="Buy" current={2} steps={[
    { name: "Trip", description: "Where", status: "danger", statusLabel: "Check the dates" }, { name: "Extras", status: "skipped", statusLabel: "Skipped" }, { name: "Cover" },
  ]} />);
  assert.deepEqual(spoken(), ["Trip, Check the dates", "Extras, Skipped", "Cover"]);
});

test("only earlier steps that may be opened are buttons, and only with onSelect", () => {
  const pressed: number[] = [];
  const steps: Step[] = [{ name: "Paid", disabled: true }, { name: "Trip" }, { name: "Cover" }, { name: "Review" }];
  show(<ProgressSteps aria-label="Buy" steps={steps} current={2} />);
  assert.equal(page.querySelectorAll("button").length, 0);
  show(<ProgressSteps aria-label="Buy" steps={steps} current={2} onSelect={(index) => pressed.push(index)} />);
  assert.deepEqual(items().map((item) => Boolean(item.querySelector("button"))), [false, true, false, false]);
  act(() => page.querySelector("button")?.click());
  assert.deepEqual(pressed, [1]);
});

test("nothing moves on the first look; forward, only the steps that were just done pop; back, none do", () => {
  const just = () => items().map((item) => item.dataset.just === "true");
  const way = () => page.querySelector("nav")?.dataset.way;
  const at = (current: number) => show(<ProgressSteps aria-label="Buy" steps={STEPS} current={current} />);
  at(1);
  assert.deepEqual([way(), just()], [undefined, [false, false, false]]);
  at(2);
  assert.deepEqual([way(), just()], ["forward", [false, true, false]]);
  at(1);
  assert.deepEqual([way(), just()], ["back", [false, false, false]]);
});

test("the circle stays the same element when its step becomes a button, so the tick can draw itself", () => {
  const at = (current: number) => show(<ProgressSteps aria-label="Buy" steps={STEPS} current={current} onSelect={() => {}} />);
  at(0);
  const before = page.querySelector(".steps-marker");
  at(1);
  assert.ok(page.querySelector("li button"));
  assert.equal(page.querySelector(".steps-marker"), before);
});

test("the steps stand in a row, unless the page has a column for them", () => {
  show(<ProgressSteps aria-label="Buy" steps={STEPS} current={1} />);
  assert.equal(page.querySelector("nav")?.dataset.layout, "row");
  show(<ProgressSteps aria-label="Buy" steps={STEPS} current={1} layout="side" />);
  assert.equal(page.querySelector("nav")?.dataset.layout, "side");
});

test("the CSS only uses tokens that exist, and no raw colours", () => {
  const css = read("progress-steps.css").replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/draw.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (name.startsWith("--steps-") ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3}|rgb\(|\dms\b/i);
});

test("every name is a label, also the one that is shown with little room", () => {
  assert.equal(read("progress-steps.tsx").match(/<span className="(steps-name )?fw-medium">/g)?.length, 4);
});
