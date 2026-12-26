import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkShape, ORDER } from "./brand.mjs";
import { output, source } from "./build.mjs";

const { scale, tokens } = source;
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

test("every step is used, or kept for brands", () => {
  const used = new Set(Object.values(tokens).map((t) => t.value));
  assert.deepEqual(scale.filter((step) => !used.has(step)), [2, 16]);
  const offered = new Set(Object.values(tokens).flatMap((t) => t.brand ?? []));
  for (const step of [2, 16]) assert.ok(offered.has(step));
});

test("larger parts have larger corners", () => {
  ORDER.forEach((name, i) => i && assert.ok(tokens[name].value >= tokens[ORDER[i - 1]].value));
});

test("a brand can pick our own value, and only steps of the scale", () => {
  for (const [name, token] of Object.entries(tokens)) {
    if (!token.brand) continue;
    assert.ok(token.brand.includes(token.value), name);
    for (const step of token.brand) assert.ok(scale.includes(step), `${name} ${step}`);
  }
});

test("options fit the corners of the list around them", () => {
  const gap = read("../spacing/tokens.json").tokens["space-inset-xsmall"].base;
  assert.equal(tokens["radius-container"].value - gap, tokens["radius-detail"].value);
});

test("a panel fits the corners of the container around it", () => {
  const gap = read("../spacing/tokens.json").tokens["space-inset-medium"].base;
  assert.equal(tokens["radius-workspace"].value - gap, tokens["radius-dialog"].value);
});

test("a checkbox never looks like a radio, in any brand", () => {
  const { touch, mouse } = read("../sizing/tokens.json").tokens["size-mark"];
  for (const mark of [touch, mouse]) assert.ok(Math.max(...tokens["radius-detail"].brand) <= mark / 4);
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

test("a brand can have pill buttons, or no round corners", () => {
  const pill = checkShape({ "radius-button": "full" });
  assert.deepEqual(pill.errors, []);
  assert.equal(pill.css, ":root {\n  --radius-button: var(--rd-full);\n}\n");
  const square = Object.fromEntries(["radius-button", ...ORDER].map((name) => [name, 0]));
  assert.deepEqual(checkShape(square).errors, []);
});

test("a brand that changes nothing gives no CSS", () => {
  assert.deepEqual(checkShape(), { css: "", errors: [] });
});

for (const [changes, words] of [
  [{ "rd-4": 5 }, /locked/],
  [{ "radius-none": 4 }, /locked/],
  [{ "radius-round": 0 }, /locked/],
  [{ "radius-hero": 8 }, /does not exist/],
  [{ "radius-detail": 6 }, /use one of these steps: 0, 2, 4/],
  [{ "radius-field": "full" }, /use one of these steps/],
  [{ "radius-button": 5 }, /use one of these steps/],
  [{ "radius-button": "6px" }, /use one of these steps/],
  [{ "radius-button": null }, /use one of these steps/],
  [{ "radius-field": 12 }, /radius-container \(8\) cannot be smaller than radius-field \(12\)/],
  [{ "radius-container": 16 }, /radius-dialog \(12\) cannot be smaller/],
  [{ "radius-field": 0 }, /radius-field \(0\) cannot be smaller than radius-detail \(4\)/],
]) {
  test(`a brand cannot set ${JSON.stringify(changes)}`, () => {
    const { css, errors } = checkShape(changes);
    assert.match(errors.join(), words);
    assert.equal(css, "");
  });
}
