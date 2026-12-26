"use client";

import { useEffect, useId } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { StatusTag } from "@kit/status-tag/status-tag.tsx";
import { VerticalTable } from "@kit/table/vertical-table.tsx";
import { Stack } from "@layout/stack.tsx";
import { formatDate, pounds } from "@/lib/format.ts";
import { CoverTable } from "@/patterns/cover-table.tsx";
import { JourneyPage } from "@/patterns/journey-page.tsx";
import { Paper } from "@/patterns/paper.tsx";
import { useAtap } from "@/state/provider.tsx";
import "./confirmation.css";

/** Prints in light colours. The pale text of the dark theme would be hard to read on white paper. */
function useLightPrint() {
  useEffect(() => {
    const page = document.documentElement;
    /** The theme from before printing. `null`: the page had none. `undefined`: nothing prints now. */
    let before: string | null | undefined;

    const useLight = () => {
      // A second "beforeprint" must not save our own "light".
      if (before === undefined) before = page.getAttribute("data-theme");
      page.setAttribute("data-theme", "light");
    };
    const putBack = () => {
      if (before === undefined) return;
      if (before === null) page.removeAttribute("data-theme");
      else page.setAttribute("data-theme", before);
      before = undefined;
    };

    window.addEventListener("beforeprint", useLight);
    window.addEventListener("afterprint", putBack);
    return () => {
      window.removeEventListener("beforeprint", useLight);
      window.removeEventListener("afterprint", putBack);
      putBack();
    };
  }, []);
}

export function Confirmation({ title }: { title: string }) {
  const { state, totalPrice } = useAtap();
  const { answers, quote, purchase } = state;
  const id = useId();
  useLightPrint();

  // The route guard moves Alex. These four are there together.
  if (!purchase || !quote || totalPrice === null || !answers.business) return null;

  const { reference, receipt, employees } = purchase;
  const { businessName } = answers.business;
  const price = pounds(purchase.monthlyPrice);
  const startsOn = formatDate(purchase.startsOn);

  const paid = [
    { id: "amountPaid", label: "Paid", kind: "number", value: pounds(receipt.amountPaid) },
    { id: "paidOn", label: "Date", kind: "date", value: formatDate(receipt.paidOn) },
    {
      id: "paymentsLeft",
      label: "Payments left",
      kind: "number",
      value: `${receipt.paymentsLeft.toLocaleString("en-GB")} of ${price}`,
    },
    { id: "total", label: "Total for the year", kind: "number", value: pounds(totalPrice) },
  ] as const;
  const [amountPaid, paidOn, paymentsLeft, total] = paid;

  return (
    <JourneyPage
      title={title}
      description={`${businessName} is covered from ${startsOn}.`}
      paper={
        <Paper
          title="Receipt"
          amountLabel={amountPaid.label}
          amount={amountPaid.value}
          groups={[
            {
              title: "Paid by",
              details: [
                { id: "business", label: "Business", value: businessName },
                { id: "reference", label: "Policy reference", value: reference },
              ],
            },
            { title: "Payments", details: [paidOn, paymentsLeft, total] },
          ]}
          note="This is a demo. No real money was taken."
        />
      }
    >
      <Stack gap="section" className="confirmation">
        <Card
          as="section"
          title="Policy reference"
          headingLevel={2}
          action={<StatusTag size="large" status="success">Active</StatusTag>}
          footer={<Button size="large" className="confirmation-print" onClick={() => window.print()}>Print or save a copy</Button>}
        >
          <Stack gap="small">
            <p className="font-value-large">{reference}</p>
            <p className="text-secondary">Keep your policy reference {reference}. You need it to make a claim.</p>
          </Stack>
        </Card>

        <Stack as="section" aria-labelledby={`${id}-policy`} gap="small">
          <h2 id={`${id}-policy`} className="font-heading-medium">Your policy</h2>
          <VerticalTable
            caption="Your policy"
            captionHidden
            details={[
              { id: "business", label: "Business", value: businessName },
              { id: "employees", label: "Number of employees", kind: "number", value: employees.toLocaleString("en-GB") },
              { id: "monthlyPrice", label: "Monthly price", kind: "number", value: price },
              { id: "startsOn", label: "Starts", kind: "date", value: startsOn },
              { id: "endsOn", label: "Ends", kind: "date", value: formatDate(purchase.endsOn) },
            ]}
          />
        </Stack>

        <Stack as="section" aria-labelledby={`${id}-receipt`} gap="small" className="journey-narrow">
          <h2 id={`${id}-receipt`} className="font-heading-medium">Your receipt</h2>
          <VerticalTable
            caption="Your receipt"
            captionHidden
            details={paid}
          />
        </Stack>

        <Stack as="section" aria-labelledby={`${id}-cover`} gap="small">
          <h2 id={`${id}-cover`} className="font-heading-medium">Your cover</h2>
          <CoverTable ratedAnswers={quote.ratedAnswers} />
        </Stack>

        <Alert status="info" title="This is a demo">
          No real insurance was bought and no real money was taken.
        </Alert>
      </Stack>
    </JourneyPage>
  );
}
