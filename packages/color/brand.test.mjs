import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildBrand } from "./brand.mjs";

const both = (path) => ({ light: path, dark: path });
const brand = (tokens, rest = {}) => buildBrand({ name: "Test", tokens, ...rest });
const stops = (result, words) => {
  assert.equal(result.css, undefined, "a brand with errors must not give CSS");
  assert.match(result.errors.join("\n"), words);
};

for (const name of ["berry", "lime"]) {
  test(`the ${name} test brand passes, and its CSS is up to date`, () => {
    const read = (type) => readFileSync(new URL(`./examples/brands/${name}.${type}`, import.meta.url), "utf8");
    const { css, errors } = buildBrand(JSON.parse(read("json")));
    assert.deepEqual(errors, []);
    assert.equal(read("css"), css);
  });
}

test("a locked token stops the build", () => {
  stops(brand({ "color-action-danger": both("Blue/Default/60") }), /color-action-danger is locked/);
  stops(brand({ "color-focus": both("Blue/Default/60") }), /color-focus is locked/);
});

test("a token that does not exist stops the build, such as a motion token", () => {
  stops(brand({ "motion-duration-fast": both("Blue/Default/60") }), /does not exist/);
});

test("a missing theme stops the build", () => {
  stops(brand({ "color-link": { light: "Blue/Default/70" } }), /color-link has no dark colour/);
});

test("weak contrast stops the build", () => {
  stops(brand({ "color-action-primary": both("Yellow/Default/30") }), /text-on-brand on action-primary, light: 1\.68/);
});

test("a raw value, an unknown colour and see-through text stop the build", () => {
  stops(brand({ "color-link": both("#0000ff") }), /not in our palette/);
  stops(brand({ "color-link": both("Pink/Default/60") }), /not in our palette/);
  stops(brand({ "color-link": both("Gray/Alpha/40") }), /must not be see-through/);
});

test("a brand cannot replace our palette", () => {
  stops(brand({ "color-link": both("Teal/Default/70") }, { palette: { Teal: { Default: { 70: "#000000" } } } }), /already in our palette/);
});

test("a primary button that looks like Delete or AI gives a warning, not an error", () => {
  const primary = (family) => brand({
    "color-action-primary": both(`${family}/Default/60`),
    "color-action-primary-hover": both(`${family}/Hover/60`),
    "color-action-primary-active": both(`${family}/Default/80`),
  });
  for (const [family, word] of [["Red", /Delete/], ["Purple", /AI/]]) {
    const { css, warnings } = primary(family);
    assert.ok(css);
    assert.match(warnings.join("\n"), word);
  }
  assert.deepEqual(primary("Blue").warnings, []);
});

test("a brand can change its fonts, with or without colours", () => {
  const typography = { "ff-heading": '"Lora", serif' };
  const alone = buildBrand({ name: "Test", typography });
  assert.match(alone.css, /--ff-heading: "Lora", serif;/);
  assert.doesNotMatch(alone.css, /data-theme/);
  assert.match(alone.warnings.join("\n"), /changes its fonts/);
  assert.match(brand({ "color-link": { light: "Teal/Default/70", dark: "Teal/Default/30" } }, { typography }).css, /--ff-heading[^]*--color-link/);
});

test("a locked text size stops the build", () => {
  stops(buildBrand({ name: "Test", typography: { "fs-14": "2rem" } }), /fs-14 is locked/);
});

test("a brand can change its section space and page width, with or without colours", () => {
  const spacing = { "space-section": { base: 48, medium: 64, large: 80 } };
  const { css, errors } = buildBrand({ name: "Test", spacing, layout: { "layout-page-max": "90rem" } });
  assert.deepEqual(errors, []);
  assert.match(css, /--space-section: var\(--sp-48\);[^]*@media[^]*--space-section: var\(--sp-80\);[^]*--layout-page-max: 90rem;/);
  assert.match(buildBrand({ name: "Test", layout: { "layout-page-max": "90rem" } }).css, /90rem/);
});

test("a locked spacing or layout token stops the build", () => {
  stops(buildBrand({ name: "Test", spacing: { "sp-16": 20 } }), /sp-16 is locked/);
  stops(buildBrand({ name: "Test", layout: { "layout-columns": 10 } }), /layout-columns is locked/);
});

test("a brand can change the reading width only with its body font, not with its heading font", () => {
  const layout = { "layout-reading-max": "38rem" };
  const withFont = (typography) => buildBrand({ name: "Test", typography, layout });
  assert.match(withFont({ "ff-body": '"Lora", serif' }).css, /--layout-reading-max: 38rem;/);
  stops(withFont({ "ff-heading": '"Lora", serif' }), /only together with ff-body/);
});

test("a brand can raise its controls, but not lower them", () => {
  const large = { touch: 56, mouse: 48 };
  const sizing = (medium) => buildBrand({ name: "Test", sizing: { "size-control-medium": medium, "size-control-large": large } });
  assert.match(sizing({ touch: 48, mouse: 40 }).css, /--size-control-medium: max\(var\(--sz-48\), 44px\);/);
  stops(sizing({ touch: 40, mouse: 32 }), /size-control-medium, touch: use one of these steps/);
});

test("a brand can change its corners, with or without colours", () => {
  const { css, errors } = buildBrand({ name: "Test", shape: { "radius-button": "full", "radius-field": 8 } });
  assert.deepEqual(errors, []);
  assert.match(css, /--radius-button: var\(--rd-full\);\n  --radius-field: var\(--rd-8\);/);
  stops(buildBrand({ name: "Test", shape: { "radius-round": 0 } }), /radius-round is locked/);
  stops(buildBrand({ name: "Test", shape: { "radius-field": 12 } }), /radius-container \(8\) cannot be smaller/);
});

test("a brand cannot change line thickness or the focus ring", () => {
  stops(buildBrand({ name: "Test", border: { "focus-ring-width": 1 } }), /"border" is not part of a brand file/);
});

test("a brand can make its shadow smaller, but cannot remove it, recolour it or change a layer", () => {
  const { css, errors } = buildBrand({ name: "Test", elevation: { "shadow-overlay": 1 } });
  assert.deepEqual(errors, []);
  assert.match(css, /--shadow-overlay: var\(--sh-1\) var\(--color-shadow\);/);
  stops(buildBrand({ name: "Test", elevation: { "shadow-overlay": 0 } }), /shadow-overlay: use one of these steps: 1, 2/);
  stops(buildBrand({ name: "Test", elevation: { "layer-sticky": 1 } }), /layer-sticky is locked/);
  stops(brand({ "color-shadow": both("Blue/Default/60") }), /color-shadow is locked/);
});

test("a brand can make icon lines thicker, but not thinner, and cannot change icon sizes", () => {
  const { css, errors } = buildBrand({ name: "Test", icon: { "icon-stroke": 2 } });
  assert.deepEqual(errors, []);
  assert.match(css, /--icon-stroke-small: 3;/);
  stops(buildBrand({ name: "Test", icon: { "icon-stroke": 1 } }), /icon-stroke: use one of these steps: 1.5, 1.75, 2/);
  stops(buildBrand({ name: "Test", icon: { "size-icon-medium": 24 } }), /size-icon-medium is locked/);
});

test("a brand changes all its gradient colours or none, and AI gradients are locked", () => {
  const gradient = (soft, solid) => ({
    "color-gradient-brand-soft-start": { light: `${soft}/Default/20`, dark: `${soft}/Default/80` },
    "color-gradient-brand-soft-end": { light: `${soft}/Default/10`, dark: `${soft}/Default/90` },
    "color-gradient-brand-solid-start": both(solid[0]),
    "color-gradient-brand-solid-end": both(solid[1]),
  });
  assert.deepEqual(brand(gradient("Blue", ["Blue/Default/60", "Blue/Default/80"])).errors, []);
  stops(brand({ "color-gradient-brand-soft-start": both("Blue/Default/20") }), /Change all the brand gradient tokens together/);
  stops(brand({ "color-gradient-ai-soft-start": both("Blue/Default/20") }), /color-gradient-ai-soft-start is locked/);
  stops(brand(gradient("Blue", ["Blue/Default/60", "Yellow/Default/30"])), /text-on-brand on gradient-brand-solid, light: 1\.68/);
  assert.match(brand({ "color-brand-solid": both("Blue/Default/60") }).warnings.join("\n"), /brand gradients keep ours/);
});
