import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { output, source } from "./build.mjs";

const { scale, tokens } = source;
const value = (name) => tokens[name].value;
const spacing = JSON.parse(readFileSync(new URL("../spacing/tokens.json", import.meta.url), "utf8")).tokens;
const ring = value("focus-ring-width") + value("focus-ring-gap");

test("every step is used, and all are whole pixels", () => {
  const used = new Set(Object.values(tokens).map((t) => Math.abs(t.value)));
  assert.deepEqual(scale.filter((step) => !used.has(step)), []);
  for (const step of scale) assert.ok(Number.isInteger(step));
});

test("the focus ring is at least 2px thick, as Accessibility asks, and has a gap", () => {
  assert.ok(value("focus-ring-width") >= 2);
  assert.ok(value("focus-ring-gap") >= 2);
});

test("an inside ring stays fully inside the part", () => {
  assert.equal(value("focus-ring-inside"), -value("focus-ring-width"));
});

test("errors and chosen parts are thicker than normal edges", () => {
  assert.ok(value("border-width-emphasis") > value("border-width-default"));
});

test("the ring fits in the space of a list, and rings of neighbours do not overlap", () => {
  assert.ok(ring <= spacing["space-inset-xsmall"].base);
  assert.ok(2 * ring <= spacing["space-gap-small"].base);
});

test("lines are in px, not rem", () => {
  assert.doesNotMatch(output["tokens.css"], /\drem/);
});

test("every variable that is used also exists", () => {
  const css = output["tokens.css"];
  // The colour is in packages/color.
  const set = new Set(["--color-focus", ...[...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1])]);
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.ok(set.has(name), name);
});

test("the CSS and the list are up to date", () => {
  for (const [name, text] of Object.entries(output)) {
    assert.equal(readFileSync(new URL(name, import.meta.url), "utf8"), text, `${name} is old: run npm run build`);
  }
});
