"use client";

import { StatusTag } from "@kit/status-tag/status-tag.tsx";
import { payments } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import type { Quote } from "@/state/types.ts";
import { coverDetails } from "./cover-table.tsx";
import { Paper } from "./paper.tsx";
import { paymentDetails } from "./payment-table.tsx";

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

/** The quote as a document. It says the same as CoverTable and PaymentTable together. */
export function QuotePaper({ businessName, quote, total, isCurrent, dueToday = false }: QuotePaperProps) {
  const price = pounds(quote.monthlyPrice);
  return (
    <Paper
      title="Quote"
      tag={isCurrent ? undefined : <StatusTag size="large" status="warning">Out of date</StatusTag>}
      amountLabel={`${businessName}, ${dueToday ? "due today" : "each month"}`}
      amount={isCurrent ? price : <s className="font-previous">{price}</s>}
      groups={[
        { title: "Your cover", details: coverDetails(quote.ratedAnswers) },
        // The amount above says the monthly price.
        { title: "Your payments", details: paymentDetails(quote, total).filter(({ id }) => id !== "monthlyPrice") },
      ]}
      note={isCurrent ? undefined : `This is your old quote. It was for ${payments.count} payments of ${price}.`}
    />
  );
}
