import { expect, test } from "vitest";
import { isPremises, premisesTypes } from "./premises.ts";
import { sampleAnswers } from "./sample.ts";

test("every type of premises stands in the list once", () => {
  const names = premisesTypes.map((type) => type.value.toLowerCase());
  expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
});

test("the answer of Alex is in the list, and other text is not", () => {
  expect(isPremises(sampleAnswers.business.premises)).toBe(true);
  expect(isPremises("A shop")).toBe(false);
  expect(isPremises("")).toBe(false);
});
