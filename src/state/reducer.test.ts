import { expect, test } from "vitest";
import { sampleAnswers } from "../data/sample.ts";
import { initialState, reducer } from "./reducer.ts";
import { isPaymentOpen, isPriceCurrent } from "./rules.ts";
import type { AtapAction, AtapState, Purchase, Quote } from "./types.ts";
import { draftFromAnswers } from "./validation.ts";

const run = (state: AtapState, ...actions: AtapAction[]) => actions.reduce(reducer, state);

const details = draftFromAnswers("details", sampleAnswers.details);
const business = draftFromAnswers("business", sampleAnswers.business);
const typeEmployees = (employees: number | null): AtapAction => ({ type: "edit-draft", drafts: { details: { ...details, employees } } });
const saveDetails: AtapAction = { type: "save-page", page: "details" };
const changeEmail: AtapAction[] = [
  { type: "edit-draft", drafts: { business: { ...business, email: "new@willowbakery.example" } } },
  { type: "save-page", page: "business" },
];

const quoteOf = (id: string, monthlyPrice: number, employees: number): Quote => ({
  id,
  monthlyPrice,
  ratedAnswers: { ...sampleAnswers.cover, ...sampleAnswers.details, employees },
});
const quote65 = quoteOf("q65", 6500, 2);
const quote82 = quoteOf("q82", 8200, 4);
const purchase: Purchase = {
  reference: "DEMO-WB-001",
  receipt: { amountPaid: 6500, paidOn: "2026-12-07", paymentsLeft: 11 },
  startsOn: "2026-12-07",
  endsOn: "2027-12-06",
  employees: 2,
  monthlyPrice: 6500,
};

const ready = run(initialState, { type: "loaded", saved: "empty" });
const complete = run(
  ready,
  {
    type: "edit-draft",
    drafts: {
      activity: sampleAnswers.activity,
      business,
      cover: draftFromAnswers("cover", sampleAnswers.cover),
      details,
    },
  },
  { type: "save-page", page: "activity" },
  { type: "save-page", page: "business" },
  { type: "save-page", page: "cover" },
  saveDetails,
);

/** Asks for a quote and gives the reply. */
function quoted(state: AtapState, quote: Quote): AtapState {
  const attemptId = `attempt-${quote.id}`;
  const { answersVersion } = state;
  return run(state, { type: "ask-for-quote", attemptId }, { type: "quote-arrived", attemptId, answersVersion, quote });
}
const at65 = quoted(complete, quote65);
const accepted = run(at65, { type: "accept" });

test("nothing works while loading", () => {
  expect(run(initialState, typeEmployees(2))).toBe(initialState);
});

test("a second load is ignored", () => {
  expect(run(complete, { type: "loaded", saved: "empty" })).toBe(complete);
});

test("another tab: a new quote replaces the whole state", () => {
  const at82 = quoted(run(at65, typeEmployees(4), saveDetails), quote82);
  const typing = run(accepted, ...changeEmail.slice(0, 1));
  expect(run(typing, { type: "other-tab-saved", saved: at82 })).toEqual(at82);
});

test("another tab: a purchase is taken over", () => {
  const paid: AtapState = { ...accepted, purchase };
  expect(run(accepted, { type: "other-tab-saved", saved: paid })).toEqual(paid);
});

test("another tab: empty and unreadable data give the empty state, also after a purchase", () => {
  const paid: AtapState = { ...accepted, purchase };
  for (const saved of ["empty", "unreadable"] as const) {
    expect(run(paid, { type: "other-tab-saved", saved })).toEqual(ready);
  }
});

test("another tab: nothing is taken over while loading", () => {
  expect(run(initialState, { type: "other-tab-saved", saved: at65 })).toBe(initialState);
  expect(run(initialState, { type: "other-tab-saved", saved: "empty" })).toBe(initialState);
});

test("unreadable data gives a fresh start and a flag", () => {
  expect(run(initialState, { type: "loaded", saved: "unreadable" })).toEqual({ ...ready, savedDataUnreadable: true });
  expect(ready.savedDataUnreadable).toBe(false);
});

test("saving four pages completes them", () => {
  expect(complete.answers).toEqual(sampleAnswers);
  expect(complete.completedPages).toEqual(["activity", "business", "cover", "details"]);
  expect(complete.answersVersion).toBe(4);
  expect(Object.values(complete.draft)).toEqual([null, null, null, null]);
});

test("typing changes the draft only", () => {
  const typed = run(accepted, typeEmployees(4));
  expect(typed).toEqual({ ...accepted, draft: { ...accepted.draft, details: { ...details, employees: 4 } } });
});

test("each page keeps its own draft", () => {
  const typed = run(ready, { type: "edit-draft", drafts: { activity: { activity: "Bak" } } }, typeEmployees(3));
  expect(typed.draft.activity).toEqual({ activity: "Bak" });
  expect(typed.draft.details?.employees).toBe(3);
});

test("cancel changes nothing", () => {
  expect(run(accepted, typeEmployees(4), { type: "cancel-edit", page: "details" })).toEqual(accepted);
});

test("saving the same answers changes nothing", () => {
  expect(run(accepted, saveDetails)).toBe(accepted);
  expect(run(accepted, typeEmployees(2), saveDetails)).toEqual(accepted);
});

test("choosing the same covers in another order changes nothing", () => {
  const cover = { covers: ["business-equipment", "public-liability"] as const, equipmentCover: "15000", coverStart: "2026-12-07" };
  expect(run(accepted, { type: "edit-draft", drafts: { cover } }, { type: "save-page", page: "cover" })).toEqual(accepted);
});

test("a page with an error is not saved and keeps its draft", () => {
  const typed = run(accepted, typeEmployees(2.5));
  expect(run(typed, saveDetails)).toBe(typed);
});

test("2 to 4 makes the price out of date at once", () => {
  const saved = run(at65, typeEmployees(4), saveDetails);
  expect(isPriceCurrent(at65)).toBe(true);
  expect(isPriceCurrent(saved)).toBe(false);
  expect(saved.quote).toEqual(quote65);
  expect(saved.answersVersion).toBe(at65.answersVersion + 1);
});

test("an email change ends the acceptance and keeps the price", () => {
  const saved = run(accepted, ...changeEmail);
  expect(isPaymentOpen(accepted)).toBe(true);
  expect(saved.acceptance).toBeNull();
  expect(isPriceCurrent(saved)).toBe(true);
  expect(isPaymentOpen(run(saved, { type: "accept" }))).toBe(true);
});

test("4 to 3 to 4 makes the quote current again, without its acceptance", () => {
  const at82 = run(quoted(run(at65, typeEmployees(4), saveDetails), quote82), { type: "accept" });
  expect(isPaymentOpen(at82)).toBe(true);
  const back = run(at82, typeEmployees(3), saveDetails, typeEmployees(4), saveDetails);
  expect(isPriceCurrent(back)).toBe(true);
  expect(back.quote).toEqual(quote82);
  expect(back.acceptance).toBeNull();
  expect(isPaymentOpen(back)).toBe(false);
});

test("an out of date price cannot be accepted", () => {
  const saved = run(at65, typeEmployees(4), saveDetails);
  expect(run(saved, { type: "accept" })).toBe(saved);
});

test("a quote needs all four pages", () => {
  expect(run(ready, { type: "ask-for-quote", attemptId: "a" })).toBe(ready);
});

test("a current price is not asked for again", () => {
  expect(run(accepted, { type: "ask-for-quote", attemptId: "a" })).toBe(accepted);
});

test("a second press is ignored, for a quote and for a payment", () => {
  const asking = run(complete, { type: "ask-for-quote", attemptId: "a" });
  expect(run(asking, { type: "ask-for-quote", attemptId: "b" })).toBe(asking);
  const paying = run(accepted, { type: "pay", attemptId: "a" });
  expect(run(paying, { type: "pay", attemptId: "b" })).toBe(paying);
});

test("a new quote keeps the one before", () => {
  const at82 = quoted(run(at65, typeEmployees(4), saveDetails), quote82);
  expect(at82.quote).toEqual(quote82);
  expect(at82.previousQuote).toEqual(quote65);
});

test("a late reply is ignored", () => {
  const { answersVersion } = complete;
  const asking = run(complete, { type: "ask-for-quote", attemptId: "a" });
  const reply: AtapAction = { type: "quote-arrived", attemptId: "a", answersVersion, quote: quote65 };

  const otherAttempt: AtapAction = { ...reply, attemptId: "old" };
  expect(run(asking, otherAttempt)).toBe(asking);

  const edited = run(asking, typeEmployees(4), saveDetails);
  expect(run(edited, reply)).toBe(edited);

  const askedAgain = run(edited, { type: "ask-for-quote", attemptId: "b" });
  expect(run(askedAgain, reply)).toBe(askedAgain);
  expect(run(askedAgain, { type: "quote-failed", attemptId: "a", answersVersion })).toBe(askedAgain);

  const startedAgain = run(asking, { type: "start-again" });
  expect(run(startedAgain, reply)).toBe(startedAgain);
});

test("a late payment reply is ignored", () => {
  const { answersVersion } = accepted;
  const reply: AtapAction = { type: "payment-succeeded", attemptId: "p", answersVersion, purchase };
  const paying = run(accepted, { type: "pay", attemptId: "p" });
  expect(run(paying, { ...reply, attemptId: "old" })).toBe(paying);
  const startedAgain = run(paying, { type: "start-again" });
  expect(run(startedAgain, reply)).toBe(startedAgain);
});

test("an edit cannot be saved while a payment works", () => {
  const { answersVersion } = accepted;
  const paying = run(accepted, { type: "pay", attemptId: "p" });
  for (const edit of [changeEmail, [typeEmployees(4), saveDetails]]) {
    const edited = run(paying, ...edit);
    expect(edited).toEqual({ ...paying, draft: edited.draft });
    expect(run(edited, { type: "payment-succeeded", attemptId: "p", answersVersion, purchase }).purchase).toEqual(purchase);
  }
});

test("an edit can be saved again after the payment failed", () => {
  const { answersVersion } = accepted;
  const saved = run(
    accepted,
    { type: "pay", attemptId: "p" },
    typeEmployees(4),
    { type: "payment-failed", attemptId: "p", answersVersion },
    saveDetails,
  );
  expect(saved.answers.details?.employees).toBe(4);
  expect(saved.acceptance).toBeNull();
});

test("a retry after a failed quote works", () => {
  const { answersVersion } = complete;
  const failed = run(
    complete,
    { type: "ask-for-quote", attemptId: "a" },
    { type: "quote-failed", attemptId: "a", answersVersion },
  );
  expect(failed.request?.status).toBe("failed");
  expect(failed.answers).toEqual(complete.answers);
  expect(quoted(failed, quote65).quote).toEqual(quote65);
  expect(quoted(failed, quote65).request).toBeNull();
});

test("no demo price keeps the count and the old quote", () => {
  const saved = run(at65, typeEmployees(3), saveDetails);
  const { answersVersion } = saved;
  const refused = run(
    saved,
    { type: "ask-for-quote", attemptId: "a" },
    { type: "no-demo-price", attemptId: "a", answersVersion },
  );
  expect(refused.request?.status).toBe("no-demo-price");
  expect(refused.answers.details?.employees).toBe(3);
  expect(refused.quote).toEqual(quote65);
});

test("a failed recalculation keeps 4 and the old quote, and blocks payment", () => {
  const saved = run(accepted, typeEmployees(4), saveDetails);
  const { answersVersion } = saved;
  const failed = run(
    saved,
    { type: "ask-for-quote", attemptId: "a" },
    { type: "quote-failed", attemptId: "a", answersVersion },
  );
  expect(failed.answers.details?.employees).toBe(4);
  expect(failed.quote).toEqual(quote65);
  expect(isPaymentOpen(failed)).toBe(false);
  expect(run(failed, { type: "accept" }, { type: "pay", attemptId: "p" })).toBe(failed);
});

test("payment is closed without acceptance", () => {
  expect(isPaymentOpen(at65)).toBe(false);
  expect(run(at65, { type: "pay", attemptId: "p" })).toBe(at65);
});

test("a failed payment keeps the acceptance, and a retry works", () => {
  const { answersVersion } = accepted;
  const failed = run(
    accepted,
    { type: "pay", attemptId: "p1" },
    { type: "payment-failed", attemptId: "p1", answersVersion },
  );
  expect(failed.acceptance).toEqual(accepted.acceptance);
  expect(isPaymentOpen(failed)).toBe(true);
  const paid = run(
    failed,
    { type: "pay", attemptId: "p2" },
    { type: "payment-succeeded", attemptId: "p2", answersVersion, purchase },
  );
  expect(paid.purchase).toEqual(purchase);
  expect(paid.request).toBeNull();
});

test("after the purchase only start again works", () => {
  const { answersVersion } = accepted;
  const paid = run(
    accepted,
    { type: "pay", attemptId: "p" },
    { type: "payment-succeeded", attemptId: "p", answersVersion, purchase },
  );
  expect(run(paid, typeEmployees(4), saveDetails, { type: "accept" }, { type: "pay", attemptId: "p2" })).toBe(paid);
  expect(run(paid, { type: "start-again" })).toEqual(ready);
});
