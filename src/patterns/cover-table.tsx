"use client";

import { type TableDetail, VerticalTable } from "@kit/table/vertical-table.tsx";
import { coverLabels } from "@/data/labels.ts";
import { coverFacts, policy } from "@/data/policy.ts";
import { formatDate, pounds } from "@/lib/format.ts";
import type { RatedAnswers } from "@/state/types.ts";

/** The facts of the cover, for the table and for QuotePaper, so they never differ. */
export function coverDetails({ covers, equipmentCover }: RatedAnswers): readonly TableDetail[] {
  return [
    ...(covers.includes("public-liability") ? [
      {
        id: "public-liability",
        label: coverLabels["public-liability"],
        kind: "number",
        value: `Up to ${pounds(coverFacts.publicLiabilityLimit)}`,
      } as const,
    ] : []),
    // `null` when equipment cover is not chosen.
    ...(equipmentCover === null ? [] : [
      { id: "business-equipment", label: coverLabels["business-equipment"], kind: "number", value: pounds(equipmentCover) } as const,
      {
        id: "excess",
        label: "Excess",
        kind: "number",
        value: `You pay the first ${pounds(coverFacts.equipmentExcess)} of each equipment claim`,
      } as const,
    ]),
    { id: "exclusion", label: "Not covered", value: coverFacts.exclusion },
    { id: "dates", label: "Dates", kind: "date", value: `${formatDate(policy.startsOn)} to ${formatDate(policy.endsOn)}` },
  ];
}

export interface CoverTableProps {
  /** The answers that the quote was priced on. */
  ratedAnswers: RatedAnswers;
}

/** What the quote covers. Put it below a heading "Your cover". */
export function CoverTable({ ratedAnswers }: CoverTableProps) {
  return <VerticalTable caption="Your cover" captionHidden details={coverDetails(ratedAnswers)} />;
}
