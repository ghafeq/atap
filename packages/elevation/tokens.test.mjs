import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkElevation } from "./brand.mjs";
import { output, source } from "./build.mjs";

const { shadows, blurs, opacities, layers, tokens } = source;
const css = output["tokens.css"];

test("every step is used, or kept for brands", () => {
  const all = Object.values(tokens).flatMap((t) => [t.value, ...(t.brand ?? [])]);
  for (const step of [...Object.keys(shadows).map(Number), ...blurs, ...opacities, ...layers]) assert.ok(all.includes(step), String(step));
});

test("a higher shadow step is larger in both ways", () => {
  assert.ok(shadows[2].down > shadows[1].down && shadows[2].blur > shadows[1].blur);
});

test("the splash screen lies above the skip link, that above sticky bars, and those above a focused part", () => {
  const value = (name) => tokens[name].value;
  assert.ok(value("layer-splash") > value("layer-skip-link"));
  assert.ok(value("layer-skip-link") > value("layer-sticky"));
  assert.ok(value("layer-sticky") > value("layer-focus"));
});

test("a part with its own theme gets the shadow colour of that theme", () => {
  assert.match(css, /:root,\n\[data-theme="light"\],\n\[data-theme="dark"\] \{\n  --shadow-card: .+\n  --shadow-overlay:/);
  assert.match(checkElevation({ "shadow-overlay": 1 }).css, /\[data-theme="dark"\] \{\n  --shadow-overlay: var\(--sh-1\) var\(--color-shadow\);/);
});

test("the colours of the shadow and of glass exist in Colour, and no brand can change them", () => {
  const groups = JSON.parse(readFileSync(new URL("../color/tokens.json", import.meta.url), "utf8"));
  const colours = Object.assign({}, ...Object.values(groups));
  for (const name of ["color-shadow", "color-glass-surface"]) {
    assert.ok(colours[name], name);
    assert.ok(!colours[name].brand, name);
  }
});

test("every variable that is used also exists", () => {
  const set = new Set([...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(set.has(name) || name === "--color-shadow", name);
});

test("the CSS and the list are up to date", () => {
  for (const [name, text] of Object.entries(output)) {
    assert.equal(readFileSync(new URL(name, import.meta.url), "utf8"), text, `${name} is old: run npm run build`);
  }
});

test("a brand can pick either shadow, and a brand that changes nothing gives no CSS", () => {
  for (const step of [1, 2]) assert.deepEqual(checkElevation({ "shadow-overlay": step }).errors, []);
  assert.deepEqual(checkElevation(), { css: "", errors: [] });
});

for (const [changes, words] of [
  [{ "sh-2": "none" }, /locked/],
  [{ "z-100": 5 }, /locked/],
  [{ "gl-16": 4 }, /locked/],
  [{ "blur-glass": 0 }, /locked/],
  [{ "layer-sticky": 200 }, /locked/],
  [{ "shadow-button": 1 }, /does not exist/],
  [{ "shadow-overlay": 0 }, /use one of these steps: 1, 2/],
  [{ "shadow-overlay": "none" }, /use one of these steps/],
]) {
  test(`a brand cannot set ${JSON.stringify(changes)}`, () => {
    const result = checkElevation(changes);
    assert.match(result.errors.join(), words);
    assert.equal(result.css, "");
  });
}
