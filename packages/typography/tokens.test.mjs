import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkTypography } from "./brand.mjs";
import { on, SCREENS } from "../responsive/screens.mjs";
import { KINDS, lineFor, output, source } from "./build.mjs";

const { families, sizes, weights, spacing, styles } = source;

test("the set has 11 styles, 8 sizes, 3 weights, 2 letter spacings and 3 families", () => {
  const count = (group) => Object.keys(group).length;
  assert.deepEqual([styles, sizes, weights, spacing, families].map(count), [11, 8, 3, 2, 3]);
});

test("nothing is smaller than 12, and every line height is a multiple of 4, except 26 for size 18", () => {
  for (const { size, line } of sizes) {
    assert.ok(size >= 12, `${size}`);
    if (size !== 18) assert.equal(line % 4, 0, `${line}`);
  }
});

test("sizes and line heights grow together, and from 16 up the ratio goes down", () => {
  for (const [i, step] of sizes.entries()) {
    const before = sizes[i - 1];
    if (!before) continue;
    assert.ok(step.size > before.size && step.line > before.line);
    if (step.size > 16) assert.ok(step.line / step.size < before.line / before.size, `${step.size}`);
  }
});

test("every size is used, and every style uses the scale", () => {
  const used = new Set(Object.values(styles).flatMap((s) => SCREENS.map((screen) => on(screen, s))));
  for (const size of used) lineFor(size);
  assert.deepEqual([...used].sort((a, b) => a - b), sizes.map((s) => s.size));
  for (const style of Object.values(styles)) assert.ok(style.use && KINDS[style.kind]);
});

test("the default text is at least 16 below the large screen, so iPhones do not zoom in", () => {
  for (const screen of ["base", "medium"]) assert.ok(on(screen, styles["font-body"]) >= 16);
});

test("headings are never smaller than the default text, and get smaller in order", () => {
  for (const screen of SCREENS) {
    const [xl, l, m, s] = ["xlarge", "large", "medium", "small"].map((n) => on(screen, styles[`font-heading-${n}`]));
    assert.ok(xl > l && l > m && m > s && s >= on(screen, styles["font-body"]), screen);
  }
});

test("a small title and large body text are larger than the default text on every screen", () => {
  for (const screen of SCREENS) {
    for (const name of ["font-heading-small", "font-body-large"]) assert.ok(on(screen, styles[name]) > on(screen, styles["font-body"]), `${name} ${screen}`);
  }
});

test("every variable that is used also exists", () => {
  const css = output["tokens.css"] + output["styles.css"];
  const set = new Set([...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1]));
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(set.has(name), name);
});

test("the CSS and the list are up to date", () => {
  for (const [name, text] of Object.entries(output)) {
    assert.equal(readFileSync(new URL(name, import.meta.url), "utf8"), text, `${name} is old: run npm run build`);
  }
});

test("our fonts are in the package, with their licences and all three weights", () => {
  const css = readFileSync(new URL("fonts.css", import.meta.url), "utf8");
  for (const [, file] of css.matchAll(/url\("\.\/(.+?)"\)/g)) {
    assert.equal(readFileSync(new URL(file, import.meta.url)).subarray(0, 4).toString(), "wOF2", file);
  }
  for (const [name, licence] of [["Inter", "inter"], ["JetBrains Mono", "jetbrains-mono"]]) {
    const faces = css.split("@font-face").filter((face) => face.includes(`font-family: "${name}"`));
    assert.equal(faces.length, 2, name);
    for (const face of faces) {
      const [, from, to] = face.match(/font-weight: (\d+) (\d+)/);
      for (const { value } of Object.values(weights)) assert.ok(value >= from && value <= to, name);
    }
    assert.ok(Object.values(families).some((family) => family.value.startsWith(`"${name}"`)), name);
    assert.match(readFileSync(new URL(`fonts/${licence}-LICENSE.txt`, import.meta.url), "utf8"), /SIL OPEN FONT LICENSE/i);
  }
});

test("a brand can change its fonts, bold weight and heading spacing", () => {
  const { lines, errors, warnings } = checkTypography({ "ff-heading": '"Lora", serif', "fw-bold": 700, "ls-heading": "-0.01em" });
  assert.deepEqual(errors, []);
  assert.deepEqual(lines, ['--ff-heading: "Lora", serif;', "--fw-bold: 700;", "--ls-heading: -0.01em;"]);
  assert.equal(warnings.length, 1);
});

for (const [name, value, words] of [
  ["fs-14", "1rem", /locked/],
  ["lh-20", "1rem", /locked/],
  ["font-body", "x", /locked/],
  ["fw-medium", 600, /locked/],
  ["ls-normal", "0.1em", /locked/],
  ["ff-title", "serif", /does not exist/],
  ["ff-body", '"Lora"', /end with a general one/],
  ["ff-body", "serif; } body { display: none", /list font names/],
  ["fw-bold", 500, /above 500/],
  ["ls-heading", "-2px", /in em/],
]) {
  test(`a brand cannot set ${name} to ${value}`, () => {
    const { lines, errors } = checkTypography({ [name]: value });
    assert.match(errors.join(), words);
    assert.deepEqual(lines, []);
  });
}
