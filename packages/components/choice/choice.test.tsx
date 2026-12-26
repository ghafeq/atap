// @vitest-environment jsdom
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, createRef, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, test } from "vitest";
import { Checkbox } from "./checkbox.tsx";
import { CheckboxGroup } from "./checkbox-group.tsx";
import { RadioGroup } from "./radio-group.tsx";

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
const inputs = () => [...page.querySelectorAll<HTMLInputElement>("input")];
const input = (index = 0) => {
  const found = inputs()[index];
  assert.ok(found, `input ${index}`);
  return found;
};
const press = (index = 0) => act(() => input(index).click());
const words = (element: Element, attribute: string) =>
  (element.getAttribute(attribute) ?? "").split(" ").filter(Boolean).map((id) => document.getElementById(id)?.textContent);
const say = (role: string) => page.querySelector(`[role=${role}]`)?.textContent;

const OPTIONS = [
  { value: "email", label: "Email", hint: "Within a day" },
  { value: "phone", label: "Phone" },
  { value: "post", label: "Post", disabled: true },
] as const;

test("the name is only the label. The hint and the result describe it.", () => {
  show(<Checkbox label="I accept the terms" hint="You can read them later" required status="danger" statusLabel="Accept the terms to go on" />);
  assert.deepEqual(words(input(), "aria-labelledby"), ["I accept the terms"]);
  assert.deepEqual(words(input(), "aria-describedby"), ["You can read them later", "Accept the terms to go on"]);
  assert.equal(input().getAttribute("aria-invalid"), "true");
  assert.equal(input().required, true);
  assert.deepEqual([say("alert"), say("status")], ["Accept the terms to go on", ""]);
});

test("a press on the hint chooses it too", () => {
  show(<Checkbox label="News" hint="Once a month" />);
  act(() => page.querySelector<HTMLElement>(".field-hint")?.click());
  assert.equal(input().checked, true);
});

test("some of it: the browser takes the dash away at every press, and it comes back while it is true", () => {
  const ref = createRef<HTMLInputElement>();
  const box = (some: boolean) => <Checkbox ref={ref} label="All" checked={false} indeterminate={some} onChange={() => show(box(true))} />;
  show(box(true));
  assert.equal(ref.current, input());
  assert.equal(input().indeterminate, true);
  press();
  assert.equal(input().indeterminate, true);
  show(box(false));
  assert.equal(input().indeterminate, false);
});

test("a hidden label is still the name", () => {
  show(<Checkbox label="Choose row 1" labelHidden />);
  assert.deepEqual(words(input(), "aria-labelledby"), ["Choose row 1"]);
  assert.ok(page.querySelector(".choice-option[data-alone] .visually-hidden"));
});

test("a group gives all chosen values, in the order of the options", () => {
  const got: string[][] = [];
  show(<CheckboxGroup label="How can we reach you?" hint="Choose at least one" options={OPTIONS} defaultValue={["phone"]} onChange={(value) => got.push(value)} />);
  const group = page.querySelector("fieldset");
  assert.ok(group);
  assert.deepEqual(words(group, "aria-labelledby"), ["How can we reach you?"]);
  assert.deepEqual(words(group, "aria-describedby"), ["Choose at least one"]);
  press(0);
  press(1);
  assert.deepEqual(got, [["email", "phone"], ["email"]]);
});

test("the box for all: none, some, all. What is off keeps its answer.", () => {
  let got: string[] = [];
  show(<CheckboxGroup label="Reach" allLabel="All ways" name="way" options={OPTIONS} defaultValue={["post"]} onChange={(value) => (got = value)} />);
  const state = () => [input().checked, input().indeterminate];
  assert.equal(input().name, "");
  assert.deepEqual(state(), [false, false]);
  press(1);
  assert.deepEqual(state(), [false, true]);
  press(0);
  assert.deepEqual([state(), got], [[true, false], ["email", "phone", "post"]]);
  press(0);
  assert.deepEqual([state(), got], [[false, false], ["post"]]);
});

test("a group that you keep yourself only changes when you say so", () => {
  show(<CheckboxGroup label="Reach" options={OPTIONS} value={["email"]} />);
  press(1);
  assert.deepEqual(inputs().map((i) => i.checked), [true, false, false]);
});

test("a form sends the values, and its reset button works", async () => {
  show(
    <form>
      <CheckboxGroup label="Reach" allLabel="All ways" name="way" options={OPTIONS} defaultValue={["email"]} />
      <RadioGroup label="Time" name="time" options={[{ value: "am", label: "Morning" }, { value: "pm", label: "Afternoon" }]} defaultValue="am" />
    </form>,
  );
  const form = page.querySelector("form");
  assert.ok(form);
  const sent = () => [...new FormData(form)].map(([key, value]) => `${key}=${String(value)}`);
  press(2);
  press(5);
  assert.deepEqual(sent(), ["way=email", "way=phone", "time=pm"]);
  await act(async () => form.reset());
  assert.deepEqual(sent(), ["way=email", "time=am"]);
  assert.equal(input().indeterminate, true);
});

test("a radio group has one answer, one name, and says what is wrong as a group", () => {
  let got = "";
  show(<RadioGroup label="How can we reach you?" required options={OPTIONS} onChange={(value) => (got = value)} status="danger" statusLabel="Choose one way" />);
  const group = page.querySelector("[role=radiogroup]");
  assert.ok(group);
  assert.deepEqual([group.getAttribute("aria-required"), group.getAttribute("aria-invalid")], ["true", "true"]);
  assert.deepEqual(words(group, "aria-describedby"), ["Choose one way"]);
  assert.equal(new Set(inputs().map((i) => i.name)).size, 1);
  press(0);
  press(1);
  assert.equal(got, "phone");
  assert.deepEqual(inputs().map((i) => i.checked), [false, true, false]);
});

test("in cards, a group is still the same radio group", () => {
  show(<RadioGroup label="A" variant="card" options={OPTIONS} defaultValue="email" />);
  assert.ok(page.querySelector('[role=radiogroup] > [data-variant="card"] > .choice-option'));
  press(1);
  assert.deepEqual(inputs().map((i) => i.checked), [false, true, false]);
});

test("a detail stands only in a card, and describes its box", () => {
  const options = [{ value: "a", label: "Fire", hint: "Pays for damage.", detail: "Up to £100" }];
  show(<CheckboxGroup label="A" variant="card" options={options} />);
  const words = (page.querySelector("input")?.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent);
  assert.deepEqual(words, ["Pays for damage.", "Up to £100"]);
  show(<CheckboxGroup label="A" options={options} />);
  assert.equal(page.querySelector(".choice-card-detail"), null);
});

test("a picture stands only in a card, and nobody hears it", () => {
  const options = [{ value: "a", label: "Shop", picture: "/shop.webp" }];
  show(<RadioGroup label="A" variant="card" options={options} />);
  assert.equal(page.querySelector(".choice-card-picture")?.getAttribute("alt"), "");
  show(<RadioGroup label="A" options={options} />);
  assert.equal(page.querySelector(".choice-card-picture"), null);
});

test("two radio groups without a name do not disturb each other", () => {
  show(<><RadioGroup label="A" options={OPTIONS} defaultValue="email" /><RadioGroup label="B" options={OPTIONS} defaultValue="phone" /></>);
  assert.deepEqual(inputs().map((i) => i.checked), [true, false, false, false, true, false]);
});

test("a group that is off turns every option off", () => {
  show(<CheckboxGroup label="Reach" allLabel="All ways" options={OPTIONS} disabled />);
  assert.ok(inputs().every((i) => i.matches(":disabled")));
});

test("the CSS only uses tokens that exist, and no raw colours or sizes", () => {
  const css = (read("choice.css") + read("choice-card.css")).replace(/\/\*[^]*?\*\//g, "");
  const tokens = ["color", "typography", "spacing", "sizing", "icon", "shape", "border", "motion"].map((name) => read(`../../${name}/tokens.css`)).join("") + read("../shared/status.css") + read("../shared/draw.css") + read("../shared/swap.css");
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) {
    assert.ok(name && (/^--(choice|text-input)-/.test(name) ? css : tokens).includes(`${name}:`), name);
    assert.doesNotMatch(name, /^--(palette|sz|sp|rd|bw|fs|lh|ls|fw|du|ea|sc)-/);
  }
  // A container query cannot read a token.
  assert.doesNotMatch(css.replace(/@container [^{]*/g, ""), /#[0-9a-f]{3}|rgb\(|\d(px|rem|ms)\b/i);
});
