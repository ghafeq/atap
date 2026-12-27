import { payments, sameRatedAnswers } from "../data/policy.ts";
import type { AtapRequest, PageAnswers, PageId, Path, PriceChange, Quote, RatedAnswers, SavedAnswers, StoredState } from "./types.ts";
import { validatePage } from "./validation.ts";

/** The groups of answers in order, with the address of their page. Activity and details share one. */
export const questionPages: readonly { page: PageId; path: Path }[] = [
  { page: "activity", path: "/" },
  { page: "details", path: "/" },
  { page: "business", path: "/business" },
  { page: "cover", path: "/cover" },
];

/** The answers that decide the price, or `null` while some are missing. */
export function ratedAnswers({ cover, details }: SavedAnswers): RatedAnswers | null {
  return cover && details ? { ...cover, ...details } : null;
}

export function isPriceCurrent({ quote, answers }: StoredState): boolean {
  const rated = ratedAnswers(answers);
  return quote !== null && rated !== null && sameRatedAnswers(quote.ratedAnswers, rated);
}

/** What the price of the quote is worth now. An old price without a request counts as failed, so there is always a way to try again. */
export function priceStatus(state: StoredState): "current" | AtapRequest["status"] {
  if (isPriceCurrent(state)) return "current";
  return state.request?.kind === "quote" ? state.request.status : "failed";
}

/** True when the acceptance is for this quote and these answers. */
export function isAccepted({ quote, acceptance, answersVersion }: StoredState): boolean {
  return quote !== null && acceptance?.quoteId === quote.id && acceptance.answersVersion === answersVersion;
}

export function isPaymentOpen(state: StoredState): boolean {
  return isPriceCurrent(state) && isAccepted(state) && state.purchase === null;
}

/** True while a payment works. Saving waits, so a payment can never belong to older answers. */
export function isPaymentWorking({ request }: StoredState): boolean {
  return request?.kind === "payment" && request.status === "working";
}

/** True when a saved edit made the price out of date. The first quote waits for "Get my quote". */
export function needsNewQuote(state: StoredState): boolean {
  return state.quote !== null && !isPriceCurrent(state);
}

export function areQuestionsComplete({ completedPages }: StoredState): boolean {
  return questionPages.every(({ page }) => completedPages.includes(page));
}

export function canOpen(state: StoredState, path: Path): boolean {
  if (state.purchase) return path === "/confirmation";
  switch (path) {
    case "/":
    case "/business":
    case "/cover": {
      const before = questionPages.slice(0, questionPages.findIndex((question) => question.path === path));
      return before.every(({ page }) => state.completedPages.includes(page));
    }
    case "/check":
      return areQuestionsComplete(state);
    case "/quote":
      return state.quote !== null;
    case "/payment":
      return isPaymentOpen(state);
    case "/confirmation":
      return false;
  }
}

/** Answers always come from validatePage, so their fields are in the same order. */
export function sameAsSaved<P extends PageId>(state: StoredState, page: P, answers: PageAnswers[P]): boolean {
  return JSON.stringify(answers) === JSON.stringify(state.answers[page]);
}

/** False for a draft that says the same as the saved answers. Typing with an error is a change. */
function hasUnsavedChanges(state: StoredState, page: PageId): boolean {
  const draft = state.draft[page];
  if (!draft) return false;
  const checked = validatePage(page, draft);
  return !checked.ok || !sameAsSaved(state, page, checked.answers);
}

/** The pages with changes that are not saved, in order. */
export function pagesWithChanges(state: StoredState): PageId[] {
  return questionPages.map(({ page }) => page).filter((page) => hasUnsavedChanges(state, page));
}

/**
 * The next unfinished step. A quote that is not accepted leads to /quote, so Alex always sees the price first.
 * Changes that are not saved lead there too, because /quote shows them.
 */
export function nextStep(state: StoredState): Path {
  if (state.purchase) return "/confirmation";
  const open = questionPages.find(({ page }) => !state.completedPages.includes(page));
  if (open) return open.path;
  if (!state.quote) return "/check";
  return isPaymentOpen(state) && pagesWithChanges(state).length === 0 ? "/payment" : "/quote";
}

/**
 * Where Continue on `path` goes. Its answers count as complete, because the page still holds the state from before the save.
 */
export function pageAfter(state: StoredState, path: Path): Path {
  const here = questionPages.filter((question) => question.path === path).map(({ page }) => page);
  const saved: StoredState = { ...state, completedPages: [...state.completedPages, ...here] };
  if (areQuestionsComplete(saved)) return state.quote ? "/quote" : "/check";
  const next = questionPages[questionPages.findIndex((question) => question.path === path) + here.length];
  // The last page opens only when the pages before it are complete, so nothing can be missing after it.
  return next?.path ?? nextStep(saved);
}

/** Where Back goes, or `null` on the first question page. */
export function pageBefore(path: Path): Path | null {
  return questionPages[questionPages.findIndex((question) => question.path === path) - 1]?.path ?? null;
}

export function totalPrice(monthly: number): number {
  return monthly * payments.count;
}

/** What changed since the quote before, or `null` when there is none or the price is the same. */
export function priceChange(quote: Quote | null, previousQuote: Quote | null): PriceChange | null {
  if (!quote || !previousQuote || quote.monthlyPrice === previousQuote.monthlyPrice) return null;
  const difference = quote.monthlyPrice - previousQuote.monthlyPrice;
  return {
    amount: Math.abs(difference),
    direction: difference > 0 ? "up" : "down",
    employeesBefore: previousQuote.ratedAnswers.employees,
    employeesNow: quote.ratedAnswers.employees,
  };
}
