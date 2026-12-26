import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { on } from "../responsive/screens.mjs";
import { checkIcon } from "./brand.mjs";
import { all, lucide, onGrid, output, sample, source } from "./build.mjs";

const { stroke, tokens, weights } = source;
const file = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const typography = JSON.parse(file("../typography/tokens.json"));
const sizing = JSON.parse(file("../sizing/tokens.json")).tokens;
const spacing = JSON.parse(file("../spacing/tokens.json")).tokens;
const icons = Object.values(tokens).filter((t) => t.stroke);
const css = output["tokens.css"];

test("every icon size gives a line of the same thickness", () => {
  for (const weight of weights) {
    for (const t of icons) for (const input of ["touch", "mouse"]) {
      assert.ok(Math.abs((onGrid(weight, t[input]) * t[input]) / source.grid - weight) < 0.001);
    }
  }
});

test("no line is thinner than ours, and every weight can be used", () => {
  assert.equal(Math.min(...weights), stroke.value);
  assert.deepEqual(stroke.brand, weights);
});

test("icons grow in order, and are never larger with a mouse", () => {
  for (const input of ["touch", "mouse"]) icons.forEach((t, i) => i && assert.ok(t[input] >= icons[i - 1][input]));
  for (const t of Object.values(tokens)) assert.ok(t.mouse <= t.touch);
});

test("a medium icon is never higher than its line of text", () => {
  const line = (screen) => typography.sizes.find((s) => s.size === on(screen, typography.styles["font-body"])).line;
  assert.ok(tokens["size-icon-medium"].touch <= line("medium"));
  assert.ok(tokens["size-icon-medium"].mouse <= line("large"));
});

test("a small icon fits in a tag, and in a small control", () => {
  const small = tokens["size-icon-small"];
  assert.ok(small.touch + 2 * spacing["space-inset-xsmall"].base <= sizing["size-tag"].touch);
  assert.ok(small.mouse < sizing["size-control-small"].mouse);
});

test("a check fits in the marker of a step", () => {
  assert.ok(tokens["size-icon-small"].touch < tokens["size-step-marker"].touch);
});

test("every icon has its own drawing, and no drawing is left over", () => {
  const used = Object.values(all).map((i) => i.lucide);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), Object.keys(lucide.icons).sort());
});

test("no drawing brings its own fill, colour, line or code", () => {
  for (const [name, svg] of Object.entries(lucide.icons)) {
    assert.doesNotMatch(svg, /\s(fill|stroke[a-z-]*|style|class|href|on[a-z]+)=|<script/i, name);
    assert.match(svg, /^(<(path|circle|rect|line|polyline|polygon|ellipse) [^<>]*\/>)+$/, name);
  }
});

test("only heart, star and bookmark may be filled, and each is one closed shape", () => {
  const filled = Object.values(all).filter((i) => i.fill).map((i) => i.lucide);
  assert.deepEqual(filled.sort(), ["bookmark", "heart", "star"]);
  for (const name of filled) assert.equal(lucide.icons[name].match(/</g).length, 1, name);
});

test("every variable that is used also exists", () => {
  const every = file("../sizing/tokens.css") + css + output["styles.css"];
  const set = new Set([...every.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
  for (const [, name] of every.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(set.has(name), name);
});

test("the CSS, the icons, the list and the sample page are up to date", () => {
  for (const [name, text] of Object.entries(output)) assert.equal(file(name), text, `${name} is old: run npm run build`);
  const page = file("examples/index.html");
  assert.equal(page, sample(page), "the sample page is old: run npm run build");
});

test("a brand can pick a thicker line, for all sizes at once", () => {
  for (const weight of stroke.brand) assert.deepEqual(checkIcon({ "icon-stroke": weight }).errors, []);
  assert.match(checkIcon({ "icon-stroke": 2 }).css, /small: 3;\n  --icon-stroke-medium: 2\.4;\n  --icon-stroke-large: 2;[^]*@media[^]*medium: 3;/);
  assert.deepEqual(checkIcon(), { css: "", errors: [] });
});

for (const [changes, words] of [
  [{ "icon-stroke": 1 }, /use one of these steps: 1.5, 1.75, 2/],
  [{ "icon-stroke": "2" }, /use one of these steps/],
  [{ "icon-stroke-small": 2 }, /Set icon-stroke/],
  [{ "size-icon-medium": 24 }, /locked/],
  [{ "iw-150": 1 }, /locked/],
  [{ library: "other" }, /does not exist/],
]) {
  test(`a brand cannot set ${JSON.stringify(changes)}`, () => {
    const result = checkIcon(changes);
    assert.match(result.errors.join(), words);
    assert.equal(result.css, "");
  });
}
