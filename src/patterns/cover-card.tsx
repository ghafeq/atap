"use client";

import { Card } from "@kit/card/card.tsx";
import { type Fact, FactList } from "@kit/fact-list/fact-list.tsx";
import { coverLabels } from "@/data/labels.ts";
import { coverFacts, policy } from "@/data/policy.ts";
import { formatDate, pounds } from "@/lib/format.ts";
import type { RatedAnswers } from "@/state/types.ts";

/** For the card and for QuotePaper, so they never differ. */
export const coverDates: Fact = {
  id: "dates",
  label: "Dates",
  value: `${formatDate(policy.startsOn)} to ${formatDate(policy.endsOn)}`,
};

/** The facts of the cover without its dates, for the card and for QuotePaper. */
export function coverDetails({ covers, equipmentCover }: RatedAnswers): readonly Fact[] {
  return [
    ...(covers.includes("public-liability") ? [
      {
        id: "public-liability",
        label: coverLabels["public-liability"],
        value: `Up to ${pounds(coverFacts.publicLiabilityLimit)}`,
      },
    ] : []),
    // `null` when equipment cover is not chosen.
    ...(equipmentCover === null ? [] : [
      { id: "business-equipment", label: coverLabels["business-equipment"], value: pounds(equipmentCover) },
      {
        id: "excess",
        label: "Excess",
        value: `You pay the first ${pounds(coverFacts.equipmentExcess)} of each equipment claim`,
      },
    ]),
    { id: "exclusion", label: "Not covered", value: coverFacts.exclusion },
  ];
}

export interface CoverCardProps {
  /** The answers that the quote was priced on. */
  ratedAnswers: RatedAnswers;
  /** Leave it out when a heading "Your cover" already stands above. */
  title?: string;
  /** False when the page says the dates somewhere else. */
  showDates?: boolean;
}

/** What the quote covers. */
export function CoverCard({ ratedAnswers, title, showDates = true }: CoverCardProps) {
  const facts = coverDetails(ratedAnswers);
  return (
    <Card as={title ? "section" : "div"} compact title={title} headingLevel={2}>
      <FactList facts={showDates ? [...facts, coverDates] : facts} />
    </Card>
  );
}
