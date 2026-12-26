"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments } from "@/data/policy.ts";
import { pounds } from "@/lib/format.ts";
import { AnswerTables } from "@/patterns/answer-tables.tsx";
import { CoverTable } from "@/patterns/cover-table.tsx";
import { PageMain } from "@/patterns/page-main.tsx";
import { useAtap } from "@/state/provider.tsx";
import "./quote-review.css";

export function QuoteReview({ title }: { title: string }) {
  const { state, totalPrice } = useAtap();
  const { answers, quote } = state;
  const router = useRouter();
  const id = useId();

  // The route guard moves Alex. These three are there together.
  if (!quote || totalPrice === null || !answers.business) return null;
  const { employees } = quote.ratedAnswers;

  return (
    <Container width="reading" align="center">
      <PageMain
        title={title}
        description={`For ${answers.business.businessName}. Check the price, the cover and your answers.`}
      >
        <Stack gap="section">
          <Card as="section" title="Your price" headingLevel={2}>
            <Stack gap="small">
              <p><span className="font-value-large">{pounds(quote.monthlyPrice)}</span> a month</p>
              <p>This price is for {employees.toLocaleString("en-GB")} {employees === 1 ? "employee" : "employees"}.</p>
              <p>
                {payments.count} payments, {pounds(totalPrice)} in total. The first payment is due when you buy.
                {payments.extraFees === 0 && " There are no extra fees."}
              </p>
            </Stack>
          </Card>

          {/* The note stands close to the cover, because it says what the cover leaves out. */}
          <Stack gap="large">
            <Stack as="section" aria-labelledby={`${id}-cover`} gap="small">
              <h2 id={`${id}-cover`} className="font-heading-medium">Your cover</h2>
              <CoverTable ratedAnswers={quote.ratedAnswers} />
            </Stack>
            <Alert status="info" title="Claims from your staff">
              <p>
                This quote does not cover claims from your staff. That needs employers' liability insurance, which most UK employers must have by law.
              </p>
              <a className="quote-staff-link" href="https://www.gov.uk/employers-liability-insurance">Read more on GOV.UK</a>
            </Alert>
          </Stack>

          <Stack as="section" aria-labelledby={`${id}-answers`} gap="medium">
            <h2 id={`${id}-answers`} className="font-heading-medium">Your answers</h2>
            <AnswerTables answers={answers} headingLevel={3} />
          </Stack>

          <Stack gap="medium">
            <p>You pay nothing yet. Next, you accept this quote.</p>
            <Button variant="primary" size="large" fullWidthOnPhone onClick={() => router.push("/accept")}>Continue</Button>
          </Stack>
        </Stack>
      </PageMain>
    </Container>
  );
}
