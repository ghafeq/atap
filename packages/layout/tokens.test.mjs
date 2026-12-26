import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { on, screens, SCREENS } from "../responsive/screens.mjs";
import { checkLayout } from "./brand.mjs";
import { output, tokens } from "./build.mjs";

const spacing = JSON.parse(readFileSync(new URL("../spacing/tokens.json", import.meta.url), "utf8")).tokens;
const wide = (value) => parseInt(value, 10) * 16;

test("columns double, then grow to 12, and always divide by 4", () => {
  assert.deepEqual(SCREENS.map((screen) => on(screen, tokens["layout-columns"])), [4, 8, 12]);
});

test("columns are wide enough on the narrowest screen of each range", () => {
  for (const [screen, width] of [["base", 320], ...Object.entries(screens).map(([name, { from }]) => [name, wide(from)])]) {
    const columns = on(screen, tokens["layout-columns"]);
    const free = width - 2 * on(screen, spacing["space-page-margin"]) - (columns - 1) * on(screen, spacing["space-column-gap"]);
    assert.ok(free / columns >= 48, `${screen}: ${free / columns}`);
  }
});

test("8 of 12 columns fit the reading width on the narrowest large screen", () => {
  const gap = on("large", spacing["space-column-gap"]);
  const column = (wide(screens.large.from) - 2 * on("large", spacing["space-page-margin"]) - 11 * gap) / 12;
  assert.ok(8 * column + 7 * gap >= wide(tokens["layout-reading-max"].base));
});

test("the page can fill the large screen", () => {
  assert.ok(wide(tokens["layout-page-max"].base) >= wide(screens.large.from));
});

test("the CSS and the list are up to date", () => {
  for (const [name, text] of Object.entries(output)) {
    assert.equal(readFileSync(new URL(name, import.meta.url), "utf8"), text, `${name} is old: run npm run build`);
  }
});

test("a brand can change the page width", () => {
  const { css, errors } = checkLayout({ "layout-page-max": "90rem" });
  assert.deepEqual(errors, []);
  assert.match(css, /--layout-page-max: 90rem;/);
});

test("a brand with its own body font can change the reading width, within limits", () => {
  const check = (value) => checkLayout({ "layout-reading-max": value }, { newBodyFont: true });
  assert.match(check("38rem").css, /--layout-reading-max: 38rem;/);
  for (const value of ["31rem", "41rem"]) assert.match(check(value).errors.join(), /from 32rem to 40rem/);
});

test("one card fits on the narrowest screen", () => {
  assert.ok(parseFloat(tokens["layout-card-min"].base) * 16 <= 320 - 2 * spacing["space-page-margin"].base);
});

for (const [name, value, words] of [
  ["layout-columns", 10, /locked/],
  ["layout-card-min", "10rem", /locked/],
  ["layout-reading-max", "38rem", /only together with ff-body/],
  ["layout-hero", "60rem", /does not exist/],
  ["layout-page-max", "1280px", /whole rem/],
  ["layout-page-max", "40rem", /from 64rem/],
  ["layout-page-max", "200rem", /to 96rem/],
  ["layout-page-max", "80rem; } body { display: none", /whole rem/],
]) {
  test(`a brand cannot set ${name} to ${value}`, () => {
    const { css, errors } = checkLayout({ [name]: value });
    assert.match(errors.join(), words);
    assert.equal(css, "");
  });
}
