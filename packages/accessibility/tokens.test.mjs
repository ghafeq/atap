import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");
const pixels = (name) => {
  const found = [...css.matchAll(new RegExp(`${name}:\\s*(\\d+)px;`, "g"))];
  assert.equal(found.length, 1, `${name} must be set once, in px`);
  return Number(found[0][1]);
};

test("touch targets never go below the approved minimums", () => {
  assert.ok(pixels("--size-target-minimum") >= 24);
  assert.ok(pixels("--size-target-default") >= 44);
});
