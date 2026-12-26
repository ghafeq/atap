"use client";

import { StatusTag } from "@kit/status-tag/status-tag.tsx";
import { payments } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import type { Quote } from "@/state/types.ts";
import { coverDetails } from "./cover-card.tsx";
import { Paper } from "./paper.tsx";
import { paymentDetails } from "./payment-details.ts";

export interface QuotePaperProps {
  businessName: string;
  quote: Quote;
  /** `totalPrice` from `useAtap`. */
  total: number;
  /** False when the answers changed after this quote. */
  isCurrent: boolean;
  /** On the payment page the amount is what Alex pays now. */
  dueToday?: boolean;
}

/** The quote as a document. PriceCard and CoverCard say the same on the page. */
export function QuotePaper({ businessName, quote, total, isCurrent, dueToday = false }: QuotePaperProps) {
  const price = pounds(quote.monthlyPrice);
  const cover = coverDetails(quote.ratedAnswers);
  const dates = cover.find(({ id }) => id === "dates");
  return (
    <Paper
      title="Quote from Atap"
      subtitle="Business insurance"
      tag={isCurrent ? undefined : <StatusTag size="large" status="warning">Out of date</StatusTag>}
      blocks={[{ id: "business", label: "For", value: businessName }, { id: "dates", label: "Dates", value: dates?.value }]}
      groups={[
        cover.filter(({ id }) => id !== "dates"),
        // The last line says the monthly price.
        paymentDetails(quote, total).filter(({ id }) => id !== "monthlyPrice"),
      ]}
      total={{
        id: "amount",
        label: dueToday ? "Due today" : "Each month",
        value: isCurrent ? price : <s className="font-previous">{price}</s>,
      }}
      note={isCurrent ? "This is a demo. It is not a real offer." : `This is your old quote. It was for ${payments.count} payments of ${price}.`}
    />
  );
}
