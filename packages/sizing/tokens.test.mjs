import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { on } from "../responsive/screens.mjs";
import { checkSizing } from "./brand.mjs";
import { INPUTS, output, source, target } from "./build.mjs";

const { scale, tokens } = source;
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const typography = read("../typography/tokens.json");
const spacing = read("../spacing/tokens.json").tokens;
const border = read("../border/tokens.json").tokens;
const controls = ["small", "medium", "large"].map((size) => tokens[`size-control-${size}`]);

test("the scale grows in steps of 4 or more, and every step is used or kept for brands", () => {
  scale.forEach((step, i) => i && assert.ok(step - scale[i - 1] >= 4));
  const used = new Set(Object.values(tokens).flatMap((t) => [t.touch, t.mouse]));
  assert.deepEqual(scale.filter((step) => !used.has(step)), [56]);
});

test("main controls are 44 on touch, and nothing people click is under 24", () => {
  assert.equal(target("default"), 44);
  for (const control of controls.slice(1)) assert.ok(control.touch >= target("default"));
  for (const token of Object.values(tokens).filter((t) => t.group === "control")) {
    for (const input of INPUTS) assert.ok(token[input] >= target("minimum"));
  }
});

test("sizes grow in order, and are never larger with a mouse", () => {
  for (const input of INPUTS) controls.forEach((c, i) => i && assert.ok(c[input] > controls[i - 1][input]));
  for (const token of Object.values(tokens)) if (token.mouse) assert.ok(token.mouse <= token.touch);
});

test("one line of text, its padding and its edge fit in every control", () => {
  const line = (screen) => typography.sizes.find((s) => s.size === on(screen, typography.styles["font-body"])).line;
  const lines = { touch: line("medium"), mouse: line("large") };
  for (const control of controls) {
    for (const input of INPUTS) assert.ok(lines[input] + 2 * spacing["space-inset-control"].base + 2 * border["border-width-default"].value <= control[input], `${input} ${control[input]}`);
  }
});

test("a tag fits its text and padding", () => {
  const { line } = typography.sizes.find((s) => s.size === typography.styles["font-body-small"].base);
  assert.equal(line + 2 * spacing["space-inset-xsmall"].base, tokens["size-tag"].touch);
});

test("an open list cuts an option in half, so people see that it scrolls", () => {
  const options = Number(tokens["size-list-max"].value.match(/^calc\(([\d.]+) \* var\(--size-control-medium\)\)$/)[1]);
  assert.equal(options % 1, 0.5);
  for (const input of INPUTS) {
    const height = options * tokens["size-control-medium"][input];
    assert.ok(tokens["size-list-max"].use.includes(`${height} `), `the list says another height than ${height}`);
  }
});

test("a brand can reach every limit we promise, for both controls together", () => {
  const top = (size) => tokens[`size-control-${size}`].brand;
  const both = (size) => ({ touch: top(size), mouse: top(size) });
  assert.deepEqual(checkSizing({ "size-control-medium": both("medium"), "size-control-large": both("large") }).errors, []);
});

test("every variable that is used also exists", () => {
  const css = output["tokens.css"];
  const set = new Set([...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(set.has(name), name);
});

test("the CSS and the list are up to date", () => {
  for (const [name, text] of Object.entries(output)) {
    assert.equal(readFileSync(new URL(name, import.meta.url), "utf8"), text, `${name} is old: run npm run build`);
  }
});

test("a brand can raise the medium and large controls", () => {
  const { css, errors } = checkSizing({ "size-control-medium": { touch: 48, mouse: 40 }, "size-control-large": { touch: 56, mouse: 48 } });
  assert.deepEqual(errors, []);
  assert.match(css, /--size-control-medium: max\(var\(--sz-48\), 44px\);[^]*@media[^]*--size-control-medium: max\(var\(--sz-40\), 24px\);/);
});

for (const [name, value, words] of [
  ["sz-44", 40, /locked/],
  ["size-target-default", 40, /locked/],
  ["size-control-small", { touch: 40, mouse: 32 }, /locked/],
  ["size-hero", { touch: 48, mouse: 48 }, /does not exist/],
  ["size-control-medium", 48, /give a value for/],
  ["size-control-medium", null, /give a value for/],
  ["size-control-medium", { touch: 40, mouse: 32 }, /touch: use one of these steps: 44, 48$/],
  ["size-control-medium", { touch: 44, mouse: 28 }, /mouse: use one of these steps: 32, 40, 44, 48$/],
  ["size-control-medium", { touch: 56, mouse: 40 }, /44, 48$/],
  ["size-list-max", { touch: 48, mouse: 48 }, /locked/],
  ["size-control-large", { touch: 280, mouse: 40 }, /48, 56/],
  ["size-control-large", { touch: 48, mouse: 56 }, /cannot be larger with a mouse/],
  ["size-control-medium", { touch: 48, mouse: 32 }, /must be larger than size-control-medium/],
]) {
  test(`a brand cannot set ${name} to ${JSON.stringify(value)}`, () => {
    const { css, errors } = checkSizing({ [name]: value });
    assert.match(errors.join(), words);
    assert.equal(css, "");
  });
}
