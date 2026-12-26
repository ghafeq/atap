"use client";

import { type TableDetail, VerticalTable } from "@kit/table/vertical-table.tsx";
import { payments } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import type { Quote } from "@/state/types.ts";

/** The payments, for the table and for QuotePaper. */
export function paymentDetails({ monthlyPrice, ratedAnswers }: Quote, total: number): readonly TableDetail[] {
  return [
    { id: "employees", label: "Number of employees", kind: "number", value: ratedAnswers.employees.toLocaleString("en-GB") },
    { id: "monthlyPrice", label: "Monthly price", kind: "number", value: pounds(monthlyPrice) },
    { id: "firstPayment", label: "First payment", kind: "number", value: `${pounds(monthlyPrice)}, due when you buy` },
    { id: "count", label: "Number of payments", kind: "number", value: payments.count.toLocaleString("en-GB") },
    { id: "extraFees", label: "Extra fees", kind: "number", value: payments.extraFees === 0 ? "None" : pounds(payments.extraFees) },
    { id: "total", label: "Total for the year", kind: "number", value: pounds(total) },
  ];
}

export interface PaymentTableProps {
  quote: Quote;
  /** `totalPrice` from `useAtap`. */
  total: number;
}

/** What Alex pays, and when. Put it below a heading "Your payments". */
export function PaymentTable({ quote, total }: PaymentTableProps) {
  return <VerticalTable caption="Your payments" captionHidden details={paymentDetails(quote, total)} />;
}
