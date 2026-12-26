import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { on, SCREENS } from "../responsive/screens.mjs";
import { checkSpacing } from "./brand.mjs";
import { output, source } from "./build.mjs";

const { scale, tokens } = source;
const names = Object.keys(tokens);
const typography = JSON.parse(readFileSync(new URL("../typography/tokens.json", import.meta.url), "utf8"));

test("the scale grows, and from 4 up every step is a multiple of 4", () => {
  for (const [i, step] of scale.entries()) {
    if (i) assert.ok(step > scale[i - 1]);
    if (step >= 4) assert.equal(step % 4, 0, `${step}`);
  }
});

test("every token uses the scale and says what it is for", () => {
  for (const [name, token] of Object.entries(tokens)) {
    assert.ok(token.use, name);
    for (const screen of SCREENS) assert.ok(scale.includes(on(screen, token)), name);
  }
});

test("only page tokens change with the screen, and they never get smaller", () => {
  for (const [name, token] of Object.entries(tokens)) {
    const values = SCREENS.map((screen) => on(screen, token));
    if (token.group !== "page") assert.equal(new Set(values).size, 1, name);
    values.forEach((value, i) => i && assert.ok(value >= values[i - 1], name));
  }
});

test("space around a group is larger than space inside it", () => {
  for (const screen of SCREENS) {
    const gaps = [...names.filter((n) => n.startsWith("space-gap-")), "space-section"].map((n) => on(screen, tokens[n]));
    gaps.forEach((gap, i) => i && assert.ok(gap > gaps[i - 1], screen));
  }
});

test("sections are clearly further apart than groups: at least 1.5 times", () => {
  for (const screen of SCREENS) {
    assert.ok(on(screen, tokens["space-section"]) >= 1.5 * on(screen, tokens["space-gap-xlarge"]), screen);
  }
});

test("the paragraph gaps in Typography are steps of our scale", () => {
  const gaps = Object.values(typography.styles).flatMap((style) => Object.values(style.paragraph ?? {}));
  assert.ok(gaps.length > 0);
  for (const gap of gaps) assert.ok(scale.includes(gap), `${gap}`);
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

test("a brand can change the section space, on every screen", () => {
  const { css, errors } = checkSpacing({ "space-section": { base: 48, medium: 64, large: 80 } });
  assert.deepEqual(errors, []);
  for (const step of [48, 64, 80]) assert.ok(css.includes(`--space-section: var(--sp-${step});`));
  assert.equal(css.match(/@media/g).length, 2);
});

for (const [name, value, words] of [
  ["sp-16", 20, /locked/],
  ["space-gap-small", { base: 4, medium: 4, large: 4 }, /locked/],
  ["space-page-margin", { base: 0, medium: 0, large: 0 }, /locked/],
  ["space-hero", { base: 48, medium: 48, large: 48 }, /does not exist/],
  ["space-section", { base: 48 }, /give a value for/],
  ["space-section", 48, /give a value for/],
  ["space-section", null, /give a value for/],
  ["space-section", { base: 50, medium: 64, large: 80 }, /these steps from the scale/],
  ["space-section", { base: 40, medium: 48, large: 64 }, /48, 64, 80/],
  ["space-section", { base: 64, medium: 48, large: 80 }, /cannot have less/],
]) {
  test(`a brand cannot set ${name} to ${JSON.stringify(value)}`, () => {
    const { css, errors } = checkSpacing({ [name]: value });
    assert.match(errors.join(), words);
    assert.equal(css, "");
  });
}
