import { expect, test } from "vitest";
import { sampleAnswers } from "../data/sample.ts";
import { initialState } from "./reducer.ts";
import type { BusinessDraft, CoverDraft, DetailsDraft } from "./types.ts";
import { draftFromAnswers, draftOf, emptyDrafts, validatePage } from "./validation.ts";

const business = draftFromAnswers("business", sampleAnswers.business);
const cover = draftFromAnswers("cover", sampleAnswers.cover);
const details = draftFromAnswers("details", sampleAnswers.details);

const wrong = (field: string, message: string) => ({ ok: false, errors: [{ field, message }] });

test("the sample answers pass on every page, with 2 employees", () => {
  expect(validatePage("activity", sampleAnswers.activity)).toEqual({ ok: true, answers: sampleAnswers.activity });
  expect(validatePage("business", business)).toEqual({ ok: true, answers: sampleAnswers.business });
  expect(validatePage("cover", cover)).toEqual({ ok: true, answers: sampleAnswers.cover });
  expect(details.employees).toBe(2);
  expect(validatePage("details", details)).toEqual({ ok: true, answers: sampleAnswers.details });
});

test.each(["", "   ", "Bread shop"])("activity %j", (activity) => {
  expect(validatePage("activity", { activity })).toEqual(wrong("activity", "Choose what your business does"));
});

test.each<[keyof BusinessDraft, string, string]>([
  ["businessName", " ", "Enter your business name"],
  ["premises", "", "Choose your type of premises"],
  ["premises", "A shop", "Choose your type of premises"],
  ["addressLine", " ", "Enter your street address"],
  ["town", " ", "Enter your town or city"],
  ["postcode", "", "Enter a UK postcode, such as BS1 4QA"],
  ["postcode", "12345", "Enter a UK postcode, such as BS1 4QA"],
  ["postcode", "BS1", "Enter a UK postcode, such as BS1 4QA"],
  ["postcode", "JE2 3AB", "We only cover businesses in the UK. This postcode is outside it"],
  ["postcode", "gy11aa", "We only cover businesses in the UK. This postcode is outside it"],
  ["postcode", "IM1 1AA", "We only cover businesses in the UK. This postcode is outside it"],
  ["contactName", " ", "Enter a contact name"],
  ["email", "", "Enter an email with an @, such as name@example.com"],
  ["email", "alex.example.com", "Enter an email with an @, such as name@example.com"],
  ["email", "alex@", "Enter an email with an @, such as name@example.com"],
])("business %s %j", (field, value, message) => {
  expect(validatePage("business", { ...business, [field]: value })).toEqual(wrong(field, message));
});

test.each<[string, Partial<CoverDraft>, string, string]>([
  ["without cover", { covers: [] }, "covers", "Choose at least one type of cover"],
  ["blank amount", { equipmentCover: "" }, "equipmentCover", "Enter an amount in pounds, such as 15,000"],
  ["amount in words", { equipmentCover: "lots" }, "equipmentCover", "Enter an amount in pounds, such as 15,000"],
  ["amount of 0", { equipmentCover: "0" }, "equipmentCover", "Enter an amount in pounds, such as 15,000"],
  ["start date missing", { coverStart: null }, "coverStart", "Choose a start date from 7 December 2026"],
  ["start date too early", { coverStart: "2026-12-06" }, "coverStart", "Choose a start date from 7 December 2026"],
  ["start date not real", { coverStart: "2027-02-30" }, "coverStart", "Choose a start date from 7 December 2026"],
])("cover %s", (_, change, field, message) => {
  expect(validatePage("cover", { ...cover, ...change })).toEqual(wrong(field, message));
});

test("the equipment amount is ignored without equipment cover", () => {
  expect(validatePage("cover", { ...cover, covers: ["public-liability"], equipmentCover: "lots" }))
    .toEqual({ ok: true, answers: { ...sampleAnswers.cover, covers: ["public-liability"], equipmentCover: null } });
});

test.each<[string, Partial<DetailsDraft>, keyof DetailsDraft, string]>([
  ["year blank", { tradingSince: "" }, "tradingSince", "Enter a year, such as 2023"],
  ["year with two digits", { tradingSince: "23" }, "tradingSince", "Enter a year, such as 2023"],
  ["year after 2026", { tradingSince: "2027" }, "tradingSince", "Enter a year, such as 2023"],
  ["turnover blank", { annualTurnover: "" }, "annualTurnover", "Enter your annual turnover in pounds"],
  ["turnover in words", { annualTurnover: "a lot" }, "annualTurnover", "Enter your annual turnover in pounds"],
  ["employees blank", { employees: null }, "employees", "Enter the number of employees"],
  ["employees zero", { employees: 0 }, "employees", "Enter 1 or more"],
  ["employees negative", { employees: -1 }, "employees", "Enter 1 or more"],
  ["employees a fraction", { employees: 2.5 }, "employees", "Enter a whole number, such as 2"],
  ["claims not chosen", { previousClaims: null }, "previousClaims", "Choose if you have made a claim"],
])("details %s", (_, change, field, message) => {
  expect(validatePage("details", { ...details, ...change })).toEqual(wrong(field, message));
});

test("the year 2026 passes", () => {
  expect(validatePage("details", { ...details, tradingSince: "2026" }).ok).toBe(true);
});

test("an empty page gives every error in page order", () => {
  const fieldsOf = (result: ReturnType<typeof validatePage>) => (result.ok ? [] : result.errors.map(({ field }) => field));
  expect(fieldsOf(validatePage("business", emptyDrafts.business)))
    .toEqual(["businessName", "premises", "addressLine", "town", "postcode", "contactName", "email"]);
  expect(fieldsOf(validatePage("details", emptyDrafts.details)))
    .toEqual(["tradingSince", "employees", "annualTurnover", "previousClaims"]);
  expect(fieldsOf(validatePage("cover", emptyDrafts.cover))).toEqual(["covers", "coverStart"]);
});

test("spaces go, and the postcode gets capitals and one space", () => {
  const typed = { ...business, businessName: " Willow Bakery ", postcode: " bs14qa ", email: " alex@willowbakery.example " };
  const before = { ...typed };
  expect(validatePage("business", typed)).toEqual({ ok: true, answers: sampleAnswers.business });
  expect(typed).toEqual(before);
});

test.each(["BS1 4QA", "EH1 1YZ", "CF10 1EP", "BT1 5GS", "G1 1XQ", "IP1 1AA"])("a postcode in the UK passes: %s", (postcode) => {
  expect(validatePage("business", { ...business, postcode }).ok).toBe(true);
});

test("15000 and 15,000 are the same amount", () => {
  for (const equipmentCover of ["15000", "15,000"]) {
    expect(validatePage("cover", { ...cover, equipmentCover })).toEqual({ ok: true, answers: sampleAnswers.cover });
  }
});

test("a form shows typing first, then saved answers, then empty fields", () => {
  const saved = { ...initialState, answers: sampleAnswers };
  expect(draftOf(initialState, "cover")).toEqual(emptyDrafts.cover);
  expect(draftOf(saved, "cover")).toEqual({ ...sampleAnswers.cover, equipmentCover: "15,000" });
  const typed = { covers: [], equipmentCover: "9", coverStart: null };
  expect(draftOf({ ...saved, draft: { ...saved.draft, cover: typed } }, "cover")).toEqual(typed);
});
