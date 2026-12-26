import assert from "node:assert/strict";
import { test } from "vitest";
import { positionAt } from "./track-geometry.ts";

test("whole numbers at the stops, halves in between, also with uneven items", () => {
  const stops = [0, 100, 300];
  assert.deepEqual([0, 50, 100, 200, 300].map((s) => positionAt(s, stops)), [0, 0.5, 1, 1.5, 2]);
});
test("right-to-left rows count the same way", () => {
  assert.deepEqual([0, -50, -100].map((s) => positionAt(s, [0, -100])), [0, 0.5, 1]);
});
test("never leaves the row, not even when the browser bounces at the end", () => {
  assert.equal(positionAt(-80, [0, 100]), 0);
  assert.equal(positionAt(180, [0, 100]), 1);
});
test("a row with one item or none is at 0", () => {
  assert.equal(positionAt(20, [0]), 0);
  assert.equal(positionAt(20, []), 0);
});
