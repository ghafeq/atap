import type { CoverId, PreviousClaims } from "../state/types.ts";

/** The words for each answer that we save as a code. A form and a summary both use them, so they never differ. */
export const coverLabels: Record<CoverId, string> = {
  "public-liability": "Public liability",
  "business-equipment": "Business equipment",
};

export const claimsLabels: Record<PreviousClaims, string> = { none: "No", some: "Yes" };
