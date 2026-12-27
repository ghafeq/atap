import { isActivity } from "../data/activities.ts";
import { today } from "../data/policy.ts";
import { isPremises } from "../data/premises.ts";
import { formatDate, parsePounds, poundsForField } from "../lib/format.ts";
import type { CoverId, FieldError, PageAnswers, PageDrafts, PageId, StoredState, Validation } from "./types.ts";

export const emptyDrafts: PageDrafts = {
  activity: { activity: "" },
  business: { businessName: "", premises: "", addressLine: "", town: "", postcode: "", contactName: "", email: "" },
  cover: { covers: [], equipmentCover: "", coverStart: null },
  details: { tradingSince: "", annualTurnover: "", employees: null, previousClaims: null },
};

const toDraft: { [P in PageId]: (answers: PageAnswers[P]) => PageDrafts[P] } = {
  activity: (answers) => answers,
  business: (answers) => answers,
  cover: ({ covers, equipmentCover, coverStart }) => ({
    covers,
    coverStart,
    equipmentCover: equipmentCover === null ? "" : poundsForField(equipmentCover),
  }),
  details: (answers) => ({
    ...answers,
    tradingSince: String(answers.tradingSince),
    annualTurnover: poundsForField(answers.annualTurnover),
  }),
};

/** Writes saved answers the way the form shows them. */
export function draftFromAnswers<P extends PageId>(page: P, answers: PageAnswers[P]): PageDrafts[P] {
  return toDraft[page](answers);
}

/** What the form of a page shows: unsaved typing, else the saved answers, else empty fields. */
export function draftOf<P extends PageId>(state: StoredState, page: P): PageDrafts[P] {
  const draft = state.draft[page];
  if (draft) return draft;
  const answers = state.answers[page];
  return answers ? draftFromAnswers(page, answers) : emptyDrafts[page];
}

/** Always this order, so choosing the same covers in another order is not a change. */
const coverOrder: readonly CoverId[] = ["public-liability", "business-equipment"];

/** Capitals and one space, or `null` when it is not a UK postcode. */
function cleanPostcode(text: string): string | null {
  const parts = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(text.replace(/\s/g, "").toUpperCase());
  return parts ? `${parts[1]} ${parts[2]}` : null;
}

/** Jersey, Guernsey and the Isle of Man write postcodes like the UK, but they are not part of it. */
const outsideUk = /^(JE|GY|IM)\d/;

function postcodeProblem(postcode: string | null): string | null {
  if (!postcode) return "Enter a UK postcode, such as BS1 4QA";
  if (outsideUk.test(postcode)) return "We only cover businesses in the UK. This postcode is outside it";
  return null;
}

function isRealDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

function employeesProblem(employees: number | null): string | null {
  if (employees === null) return "Enter the number of employees";
  if (employees <= 0) return "Enter 1 or more";
  if (!Number.isInteger(employees)) return "Enter a whole number, such as 2";
  return null;
}

const validators: { [P in PageId]: (draft: PageDrafts[P]) => Validation<P> } = {
  activity(draft) {
    const { activity } = draft;
    return isActivity(activity)
      ? { ok: true, answers: { activity } }
      : { ok: false, errors: [{ field: "activity", message: "Choose what your business does" }] };
  },

  business(draft) {
    const errors: FieldError<"business">[] = [];
    const postcode = cleanPostcode(draft.postcode);
    const postcodeMessage = postcodeProblem(postcode);
    const answers = {
      businessName: draft.businessName.trim(),
      premises: draft.premises.trim(),
      // People often copy the comma too, and we add our own.
      addressLine: draft.addressLine.trim().replace(/[\s,]+$/, ""),
      town: draft.town.trim(),
      postcode: postcode ?? "",
      contactName: draft.contactName.trim(),
      email: draft.email.trim(),
    };
    if (!answers.businessName) errors.push({ field: "businessName", message: "Enter your business name" });
    if (!isPremises(answers.premises)) errors.push({ field: "premises", message: "Choose your type of premises" });
    if (!answers.addressLine) errors.push({ field: "addressLine", message: "Enter your street address" });
    if (!answers.town) errors.push({ field: "town", message: "Enter your town or city" });
    if (postcodeMessage) errors.push({ field: "postcode", message: postcodeMessage });
    if (!answers.contactName) errors.push({ field: "contactName", message: "Enter a contact name" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email)) {
      errors.push({ field: "email", message: "Enter an email with an @, such as name@example.com" });
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true, answers };
  },

  cover(draft) {
    const { coverStart } = draft;
    const errors: FieldError<"cover">[] = [];
    const covers = coverOrder.filter((cover) => draft.covers.includes(cover));
    const equipmentCover = covers.includes("business-equipment") ? parsePounds(draft.equipmentCover) : null;
    if (covers.length === 0) errors.push({ field: "covers", message: "Choose at least one type of cover" });
    // No cover for £0, so an amount of 0 is wrong too.
    if (covers.includes("business-equipment") && !equipmentCover) {
      errors.push({ field: "equipmentCover", message: "Enter an amount in pounds, such as 15,000" });
    }
    if (!coverStart || !isRealDate(coverStart) || coverStart < today) {
      errors.push({ field: "coverStart", message: `Choose a start date from ${formatDate(today)}` });
    }
    if (errors.length > 0 || !coverStart) return { ok: false, errors };
    return { ok: true, answers: { covers, equipmentCover, coverStart } };
  },

  details({ employees, previousClaims, ...typed }) {
    const errors: FieldError<"details">[] = [];
    const year = typed.tradingSince.trim();
    const annualTurnover = parsePounds(typed.annualTurnover);
    const employeesMessage = employeesProblem(employees);
    if (!/^\d{4}$/.test(year) || year > today.slice(0, 4)) {
      errors.push({ field: "tradingSince", message: "Enter a year, such as 2023" });
    }
    if (employeesMessage) errors.push({ field: "employees", message: employeesMessage });
    if (annualTurnover === null) {
      errors.push({ field: "annualTurnover", message: "Enter your annual turnover in pounds" });
    }
    if (!previousClaims) errors.push({ field: "previousClaims", message: "Choose if you have made a claim" });
    if (errors.length > 0 || annualTurnover === null || employees === null || !previousClaims) {
      return { ok: false, errors };
    }
    return { ok: true, answers: { tradingSince: Number(year), annualTurnover, employees, previousClaims } };
  },
};

/** Gives clean answers, or an error for each wrong field in page order. It never changes the draft. */
export function validatePage<P extends PageId>(page: P, draft: PageDrafts[P]): Validation<P> {
  return validators[page](draft);
}
