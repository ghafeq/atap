import { sampleAnswers } from "./sample.ts";

/**
 * Dummy data. Types of premises in plain words. The first is the answer of Alex. We wrote the last three ourselves.
 * The words are the answer, so they are what we save. Each one stands here once.
 */
export const premisesTypes: readonly string[] = [
  sampleAnswers.business.premises,
  "One owned shop with equipment kept on site",
  "More than one shop or site",
  "Home, or no fixed premises",
];

export function isPremises(text: string): boolean {
  return premisesTypes.includes(text);
}
