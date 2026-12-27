import { type Check, isNumber, isText, listOf, oneOf, orNull, shape } from "../lib/shape.ts";
import type { CoverAnswers, DetailsAnswers, Purchase, Quote, RatedAnswers, Receipt } from "../state/types.ts";
import { claimsIds, coverIds } from "./labels.ts";

/** The shape of what the state and the service both save. */

export const isCovers = listOf(oneOf(...coverIds));
export const isClaims = oneOf(...claimsIds);

const coverFields = { covers: isCovers, equipmentCover: orNull(isNumber), coverStart: isText };
const detailsFields = { tradingSince: isNumber, annualTurnover: isNumber, employees: isNumber, previousClaims: isClaims };

export const isCoverAnswers = shape<CoverAnswers>(coverFields);
export const isDetailsAnswers = shape<DetailsAnswers>(detailsFields);

export const isQuote: Check<Quote> = shape<Quote>({
  id: isText,
  monthlyPrice: isNumber,
  ratedAnswers: shape<RatedAnswers>({ ...coverFields, ...detailsFields }),
});

export const isPurchase: Check<Purchase> = shape<Purchase>({
  reference: isText,
  receipt: shape<Receipt>({ amountPaid: isNumber, paidOn: isText, paymentsLeft: isNumber }),
  startsOn: isText,
  endsOn: isText,
  employees: isNumber,
  monthlyPrice: isNumber,
});
