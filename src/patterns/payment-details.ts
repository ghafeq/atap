import type { TableDetail } from "@kit/table/vertical-table.tsx";
import { payments } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import type { Quote } from "@/state/types.ts";

/** What Alex pays, and when, for QuotePaper. */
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
