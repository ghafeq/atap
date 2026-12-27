import type { CoverId, PreviousClaims } from "../state/types.ts";

/** The words for each answer that we save as a code. A form and a summary both use them, so they never differ. */
export const coverLabels: Record<CoverId, string> = {
  "public-liability": "Public liability",
  "business-equipment": "Business equipment",
};

export const claimsLabels: Record<PreviousClaims, string> = { none: "No", some: "Yes" };

/** From the labels, because the type check makes sure that those are complete. In the order that every page uses. */
export const coverIds = Object.keys(coverLabels) as readonly CoverId[];
export const claimsIds = Object.keys(claimsLabels) as readonly PreviousClaims[];
