import { expect, test } from "vitest";
import { activityGroups, isActivity } from "./activities.ts";
import { sampleAnswers } from "./sample.ts";

const all = activityGroups.flatMap(({ activities }) => activities);

test("every activity and every sector stands in the list once", () => {
  const twice = (names: readonly string[]) => names.filter((name, index) => names.indexOf(name) !== index);
  expect(twice(all.map((name) => name.toLowerCase()))).toEqual([]);
  expect(twice(activityGroups.map(({ sector }) => sector))).toEqual([]);
});

test("no activity is empty or has spaces around it", () => {
  expect(all.filter((name) => name === "" || name !== name.trim())).toEqual([]);
});

test("the answer of Alex is in the list, and free text is not", () => {
  expect(isActivity(sampleAnswers.activity.activity)).toBe(true);
  expect(isActivity("Bread shop")).toBe(false);
});
