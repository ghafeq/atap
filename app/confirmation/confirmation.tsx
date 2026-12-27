"use client";

import { useEffect } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { IconText } from "@kit/icon/icon-text.tsx";
import { StatusTag } from "@kit/status-tag/status-tag.tsx";
import { Stack } from "@layout/stack.tsx";
import { employeeCount, formatDate, pounds } from "@/lib/format.ts";
import { CoverCard } from "@/patterns/cover-card.tsx";
import { FactList } from "@kit/fact-list/fact-list.tsx";
import { JourneyPage } from "@/patterns/journey-page.tsx";
import { Paper } from "@/patterns/paper.tsx";
import { StaffNote } from "@/patterns/staff-note.tsx";
import { useAtap } from "@/state/provider.tsx";
import { PolicyTimeline } from "./policy-timeline.tsx";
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
  useLightPrint();

  // The route guard moves Alex. These four are there together.
  if (!purchase || !quote || totalPrice === null || !answers.business) return null;

  const { reference, receipt, employees } = purchase;
  const { businessName } = answers.business;
  const price = pounds(purchase.monthlyPrice);
  const startsOn = formatDate(purchase.startsOn);

  const payment = [
    { id: "paidOn", label: "Date", value: formatDate(receipt.paidOn) },
    { id: "paymentsLeft", label: "Payments left", value: `${receipt.paymentsLeft.toLocaleString("en-GB")} of ${price}` },
    { id: "total", label: "Total for the year", value: pounds(totalPrice) },
  ];
  const amountPaid = { id: "amountPaid", label: "Paid", value: pounds(receipt.amountPaid) };

  return (
    <JourneyPage
      title={title}
      description={`${businessName} is covered from ${startsOn}.`}
      paperKind="receipt"
      paper={
        <Paper
          title="Receipt from Atap"
          subtitle={reference}
          blocks={[
            { id: "business", label: "Paid by", value: businessName },
            { id: "status", label: "Status", value: <IconText icon="success" status="success" strong>First payment received</IconText> },
          ]}
          groups={[payment]}
          total={amountPaid}
          note="This is a demo. No real money was taken."
        />
      }
    >
      <Stack gap="small" className="confirmation">
        <Card
          as="section"
          compact
          title="Policy reference"
          headingLevel={2}
          action={<StatusTag size="large" status="success">Active</StatusTag>}
          footer={<Button size="large" leadingIcon="download" className="no-print" onClick={() => window.print()}>Print or save a copy</Button>}
        >
          <Stack gap="xsmall">
            <p className="font-value-large">{reference}</p>
            <p className="text-secondary">Keep your policy reference <span className="confirmation-reference">{reference}</span>. You need it to make a claim.</p>
          </Stack>
        </Card>

        <Card as="section" compact title="Your policy" headingLevel={2} className="confirmation-half">
          <PolicyTimeline
            moments={[
              { id: "covered", title: `Starts on ${startsOn}`, detail: `Policy for a business with ${employeeCount(employees)}.`, now: true },
              { id: "payments", title: "Every month", detail: `${receipt.paymentsLeft.toLocaleString("en-GB")} more payments of ${price}.` },
              { id: "end", title: `Ends on ${formatDate(purchase.endsOn)}`, detail: "The last day of your cover." },
            ]}
          />
        </Card>

        <CoverCard title="Your cover" ratedAnswers={quote.ratedAnswers} showDates={false} />

        <Card as="section" compact title="Your receipt" headingLevel={2} className="journey-narrow confirmation-half">
          <FactList facts={[amountPaid, ...payment]} />
        </Card>

        {/* Again after buying, because now is the time to arrange it. Not on the printed copy, which is one sheet. */}
        <div className="no-print"><StaffNote about="policy" /></div>

        {/* Grey: it only informs. */}
        <Alert status="neutral" title="This is a demo">
          No real insurance was bought and no real money was taken.
        </Alert>
      </Stack>
    </JourneyPage>
  );
}
