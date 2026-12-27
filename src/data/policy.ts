import type { RatedAnswers } from "../state/types.ts";
import { correctedEmployees, sampleAnswers } from "./sample.ts";

/** Always the same day, so the demo never goes out of date. */
export const today = "2026-12-07";

/** The only country where Atap insures businesses. */
export const country = "United Kingdom";

export const policy = { reference: "DEMO-WB-001", startsOn: "2026-12-07", endsOn: "2027-12-06" };

export const coverFacts = {
  publicLiabilityLimit: 100000000,
  /** For each equipment claim. */
  equipmentExcess: 25000,
  /** With an example, because "spoilage" is a word of insurers. */
  exclusion: "Stock spoilage, such as food that goes bad",
  /** Everything that is not covered, in a few words. It stands beside the price. */
  exclusionsInShort: "stock spoilage and claims from your staff",
};

/** The first payment is due at checkout. There are no extra fees. */
export const payments = { count: 12, extraFees: 0 };

export const testCard = { number: "4242 4242 4242 4242", expiry: "12/30", securityCode: "123" };

/** The only prices there are, by number of employees. They need the other sample answers. */
const monthlyPrices = new Map([
  [sampleAnswers.details.employees, 6500],
  [correctedEmployees, 8200],
]);

/** True when both give the same price. The order of covers does not matter. */
export function sameRatedAnswers(a: RatedAnswers, b: RatedAnswers): boolean {
  return (
    [...a.covers].sort().join() === [...b.covers].sort().join() &&
    a.equipmentCover === b.equipmentCover &&
    a.tradingSince === b.tradingSince &&
    a.annualTurnover === b.annualTurnover &&
    a.employees === b.employees &&
    a.previousClaims === b.previousClaims &&
    a.coverStart === b.coverStart
  );
}

/** The monthly price, or `null` when the demo has none for these answers. */
export function monthlyPriceFor(answers: RatedAnswers): number | null {
  const priced = { ...sampleAnswers.cover, ...sampleAnswers.details, employees: answers.employees };
  return sameRatedAnswers(answers, priced) ? (monthlyPrices.get(answers.employees) ?? null) : null;
}
