import assert from "node:assert/strict";
import { test } from "vitest";
import { type CharSlot, changeChars, firstSlots, placesOf } from "./roll-state.ts";

let count = 100;
const change = (
  slots: readonly CharSlot[],
  value: string,
  align: "start" | "end" = "end",
  direction: "up" | "down" = "up",
  animate = true,
) => changeChars(slots, value, align, { direction, animate, newId: () => count++ });

const now = (slots: readonly CharSlot[]) => slots.map((s) => s.current?.content ?? "").join("");
/** The characters that kept their element. */
const kept = (before: readonly CharSlot[], after: readonly CharSlot[]) => {
  const ids = new Set(before.map((s) => s.current?.id));
  return after.filter((s) => s.current && ids.has(s.current.id)).map((s) => s.current?.content).join("");
};

test("typing keeps the digits that are already there", () => {
  const before = firstSlots("$2", "start");
  const after = change(before, "$25", "start");
  assert.equal(now(after), "$25");
  assert.equal(kept(before, after), "$2");
  assert.equal(after.flatMap((s) => s.leaving).length, 0);
});

test("totals keep ones, tens and hundreds in place", () => {
  const before = firstSlots("125", "end");
  const after = change(before, "130");
  assert.equal(kept(before, after), "1");
  assert.deepEqual(after.map((s) => s.leaving[0]?.content), [undefined, "2", "5"]);
});

test("a longer number keeps its sign and comma", () => {
  const before = firstSlots("$1,250", "start");
  const after = change(before, "$12,500", "start");
  assert.equal(now(after), "$12,500");
  assert.equal(kept(before, after), "$12,50");
});

test("a sign behind the number is kept too", () => {
  const before = firstSlots("2 €", "start");
  assert.equal(kept(before, change(before, "25 €", "start")), "2 €");
});

test("text with no digits is compared from the front", () => {
  const before = firstSlots("ABC", "end");
  assert.equal(kept(before, change(before, "ABD")), "AB");
});

test("every place has its own name", () => {
  for (const value of ["$1,234,567.89", "25 €", "ABC", "", "A1-B2", "+1 (2)"]) {
    for (const align of ["start", "end"] as const) {
      const keys = placesOf(value, align).map((p) => p.key);
      assert.equal(new Set(keys).size, keys.length, value);
    }
  }
});

test("a place that is gone stays beside its old neighbor", () => {
  const deleted = change(firstSlots("25", "start"), "2", "start", "down");
  assert.deepEqual(deleted.map((s) => s.current?.content ?? `(${s.leaving[0]?.content})`), ["2", "(5)"]);
  const smaller = change(firstSlots("1,000", "end"), "999", "end", "down");
  assert.deepEqual(
    smaller.map((s) => s.current?.content ?? `(${s.leaving[0]?.content})`),
    ["(1)", "(,)", "9", "9", "9"],
  );
});

test("the latest value wins, with at most one leaving character in a place", () => {
  let slots = firstSlots("1", "end");
  for (const value of ["2", "3", "4", "5"]) slots = change(slots, value);
  assert.equal(now(slots), "5");
  assert.deepEqual(slots[0]?.leaving.map((p) => p.content), ["4"]);
});

test("a character that comes back turns around, and the other one makes way", () => {
  const first = firstSlots("1", "end");
  const second = change(first, "2", "end", "up");
  const third = change(second, "1", "end", "down");
  assert.equal(third[0]?.current?.id, first[0]?.current?.id);
  assert.deepEqual(third[0]?.leaving.map((p) => [p.content, p.leaving]), [["2", "down"]]);
});

test("with no motion nothing arrives and nothing leaves", () => {
  const after = change(firstSlots("19", "end"), "20", "end", "up", false);
  assert.equal(now(after), "20");
  assert.ok(after.every((s) => s.leaving.length === 0 && s.current?.entered === null));
});
