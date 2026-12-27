import { expect, test } from "vitest";
import { sampleAnswers } from "../data/sample.ts";
import { initialState } from "./reducer.ts";
import {
  canOpen, isPriceCurrent, needsNewQuote, nextStep, pageAfter, pageBefore, pagesWithChanges, priceChange, priceStatus,
  ratedAnswers, totalPrice,
} from "./rules.ts";
import type { AtapState, PageId, Path, Quote } from "./types.ts";
import { draftFromAnswers } from "./validation.ts";

const paths: Path[] = ["/", "/business", "/cover", "/check", "/quote", "/payment", "/confirmation"];
const quoteOf = (id: string, monthlyPrice: number, employees: number): Quote => ({
  id,
  monthlyPrice,
  ratedAnswers: { ...sampleAnswers.cover, ...sampleAnswers.details, employees },
});
const quote65 = quoteOf("q65", 6500, 2);
const quote82 = quoteOf("q82", 8200, 4);

const empty: AtapState = { ...initialState, status: "ready" };
const upTo = (...pages: PageId[]): AtapState => ({ ...empty, completedPages: pages });
const complete: AtapState = {
  ...upTo("activity", "details", "business", "cover"),
  answers: sampleAnswers,
  answersVersion: 4,
};
const quoted: AtapState = { ...complete, quote: quote65 };
const outOfDate: AtapState = { ...complete, quote: quote82 };
const accepted: AtapState = { ...quoted, acceptance: { quoteId: "q65", answersVersion: 4 } };
const bought: AtapState = {
  ...accepted,
  purchase: {
    reference: "DEMO-WB-001",
    receipt: { amountPaid: 6500, paidOn: "2026-12-07", paymentsLeft: 11 },
    startsOn: "2026-12-07",
    endsOn: "2027-12-06",
    employees: 2,
    monthlyPrice: 6500,
  },
};

const questions: Path[] = ["/", "/business", "/cover"];
test.each<[string, AtapState, Path[], Path]>([
  ["at the start", empty, ["/"], "/"],
  ["after activity, with details missing on the same page", upTo("activity"), ["/"], "/"],
  ["after details", upTo("activity", "details"), ["/", "/business"], "/business"],
  ["after business", upTo("activity", "details", "business"), questions, "/cover"],
  ["with all answers", complete, [...questions, "/check"], "/check"],
  ["with a current quote", quoted, [...questions, "/check", "/quote"], "/quote"],
  ["with an out of date quote", outOfDate, [...questions, "/check", "/quote"], "/quote"],
  ["after acceptance", accepted, [...questions, "/check", "/quote", "/payment"], "/payment"],
  ["after the purchase", bought, ["/confirmation"], "/confirmation"],
])("%s: the open addresses and the next step", (_, state, open, next) => {
  expect(paths.filter((path) => canOpen(state, path))).toEqual(open);
  expect(nextStep(state)).toBe(next);
  expect(canOpen(state, nextStep(state))).toBe(true);
});

test("changes that are not saved lead to /quote, and payment stays open", () => {
  const email = { ...sampleAnswers.business, email: "new@willowbakery.example" };
  const typed: AtapState = { ...accepted, draft: { ...accepted.draft, business: email } };
  expect(nextStep(typed)).toBe("/quote");
  expect(canOpen(typed, "/payment")).toBe(true);
  expect(nextStep({ ...typed, purchase: bought.purchase })).toBe("/confirmation");
  expect(nextStep({ ...typed, quote: null, acceptance: null })).toBe("/check");
});

test("the pages with unsaved changes come in page order", () => {
  const draft = { ...empty.draft, business: sampleAnswers.business, activity: { activity: "Bak" } };
  expect(pagesWithChanges({ ...empty, draft })).toEqual(["activity", "business"]);
  expect(pagesWithChanges(empty)).toEqual([]);
});

test("a draft that says the same as the saved answers is not a change", () => {
  const details = draftFromAnswers("details", sampleAnswers.details);
  const same: AtapState = {
    ...accepted,
    draft: {
      activity: sampleAnswers.activity,
      business: { ...sampleAnswers.business, town: " Bristol " },
      cover: { covers: ["business-equipment", "public-liability"], equipmentCover: "15000", coverStart: "2026-12-07" },
      details,
    },
  };
  expect(pagesWithChanges(same)).toEqual([]);
  expect(nextStep(same)).toBe("/payment");
  for (const employees of [4, 2.5, null]) {
    const typed: AtapState = { ...same, draft: { ...same.draft, details: { ...details, employees } } };
    expect(pagesWithChanges(typed)).toEqual(["details"]);
    expect(nextStep(typed)).toBe("/quote");
  }
});

test.each<[string, AtapState, Path, Path]>([
  ["activity and details, at the start", empty, "/", "/business"],
  ["business", upTo("activity", "details"), "/business", "/cover"],
  ["cover, the last page", upTo("activity", "details", "business"), "/cover", "/check"],
  ["activity again, with later pages open", upTo("activity", "details", "business"), "/", "/business"],
  ["an edit before the first quote", complete, "/business", "/check"],
  ["an edit after a quote", quoted, "/", "/quote"],
  ["an edit with an out of date quote", outOfDate, "/cover", "/quote"],
])("Continue after %s", (_, state, path, next) => {
  expect(pageAfter(state, path)).toBe(next);
});

test("Back goes to the question page before, and activity has none", () => {
  expect(questions.map(pageBefore)).toEqual([null, "/", "/business"]);
});

test("an acceptance of another quote or older answers does not open payment", () => {
  expect(canOpen({ ...quoted, acceptance: { quoteId: "q82", answersVersion: 4 } }, "/payment")).toBe(false);
  expect(canOpen({ ...quoted, acceptance: { quoteId: "q65", answersVersion: 3 } }, "/payment")).toBe(false);
});

test("the order of covers does not make a price out of date", () => {
  const cover = { ...sampleAnswers.cover, covers: ["business-equipment", "public-liability"] as const };
  expect(isPriceCurrent({ ...quoted, answers: { ...sampleAnswers, cover } })).toBe(true);
});

test.each([
  ["covers", { covers: ["public-liability"] as const }],
  ["equipmentCover", { equipmentCover: 1 }],
  ["tradingSince", { tradingSince: 2022 }],
  ["annualTurnover", { annualTurnover: 1 }],
  ["employees", { employees: 4 }],
  ["previousClaims", { previousClaims: "some" as const }],
  ["coverStart", { coverStart: "2026-12-08" }],
])("a change of %s makes the price out of date", (_, change) => {
  expect(isPriceCurrent({ ...quoted, quote: { ...quote65, ratedAnswers: { ...quote65.ratedAnswers, ...change } } })).toBe(false);
});

test("rated answers are missing until cover and details are saved", () => {
  expect(ratedAnswers(empty.answers)).toBeNull();
  expect(ratedAnswers({ ...sampleAnswers, details: null })).toBeNull();
  expect(ratedAnswers(sampleAnswers)).toEqual(quote65.ratedAnswers);
});

test("only an out of date price needs a new quote", () => {
  expect([complete, quoted, outOfDate].map(needsNewQuote)).toEqual([false, false, true]);
});

test.each([[8200, 98400], [6500, 78000]])("the total of %i is %i", (monthly, total) => {
  expect(totalPrice(monthly)).toBe(total);
});

test("the price change has the difference, the direction and both counts", () => {
  expect(priceChange(quote82, quote65)).toEqual({ amount: 1700, direction: "up", employeesBefore: 2, employeesNow: 4 });
  expect(priceChange(quote65, quote82)).toEqual({ amount: 1700, direction: "down", employeesBefore: 4, employeesNow: 2 });
  expect(priceChange(quote65, null)).toBeNull();
  expect(priceChange(null, null)).toBeNull();
});

test.each<[string, AtapState, ReturnType<typeof priceStatus>]>([
  ["a price that belongs to the answers", quoted, "current"],
  ["an old price while a new one comes", { ...outOfDate, request: { kind: "quote", status: "working", attemptId: "a", answersVersion: 4 } }, "working"],
  ["an old price without a demo price", { ...outOfDate, request: { kind: "quote", status: "no-demo-price", attemptId: "a", answersVersion: 4 } }, "no-demo-price"],
  ["an old price without a request, so people can try again", outOfDate, "failed"],
  ["a current price with a failed payment", { ...accepted, request: { kind: "payment", status: "failed", attemptId: "a", answersVersion: 4 } }, "current"],
])("%s", (_, state, status) => {
  expect(priceStatus(state)).toBe(status);
});
