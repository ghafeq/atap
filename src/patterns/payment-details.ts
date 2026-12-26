import { payments } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import type { Quote } from "@/state/types.ts";
import type { Fact } from "@kit/fact-list/fact-list.tsx";

/** What Alex pays, and when, for QuotePaper. */
export function paymentDetails({ monthlyPrice, ratedAnswers }: Quote, total: number): readonly Fact[] {
  return [
    { id: "employees", label: "Number of employees", value: ratedAnswers.employees.toLocaleString("en-GB") },
    { id: "monthlyPrice", label: "Monthly price", value: pounds(monthlyPrice) },
    { id: "firstPayment", label: "First payment", value: `${pounds(monthlyPrice)}, due when you buy` },
    { id: "count", label: "Number of payments", value: payments.count.toLocaleString("en-GB") },
    { id: "extraFees", label: "Extra fees", value: payments.extraFees === 0 ? "None" : pounds(payments.extraFees) },
    { id: "total", label: "Total for the year", value: pounds(total) },
  ];
}
