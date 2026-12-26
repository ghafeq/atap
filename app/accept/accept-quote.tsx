"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { Checkbox } from "@kit/choice/checkbox.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments } from "@/data/policy.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { CoverTable } from "@/patterns/cover-table.tsx";
import { focusField } from "@/patterns/focus-field.ts";
import { JourneyPage } from "@/patterns/journey-page.tsx";
import { PaymentTable } from "@/patterns/payment-table.tsx";
import { QuotePaper } from "@/patterns/quote-paper.tsx";
import { useAtap } from "@/state/provider.tsx";
import type { Quote } from "@/state/types.ts";

export function AcceptQuote({ title }: { title: string }) {
  const { state, totalPrice } = useAtap();
  const { answers, quote } = state;
  const router = useRouter();
  const id = useId();

  // The route guard moves Alex. These three are there together.
  if (!quote || totalPrice === null || !answers.business) return null;

  return (
    <JourneyPage
      title={title}
      description="Read the price and the cover one more time. You pay on the next page."
      onBack={() => router.push("/quote")}
      action={{ label: "Accept and go to payment", form: `${id}-form` }}
      paper={<QuotePaper businessName={answers.business.businessName} quote={quote} total={totalPrice} isCurrent />}
    >
      <Stack gap="section">
        <Stack as="section" aria-labelledby={`${id}-payments`} gap="small" className="journey-narrow">
          <h2 id={`${id}-payments`} className="font-heading-medium">Your payments</h2>
          <PaymentTable quote={quote} total={totalPrice} />
        </Stack>

        <Stack as="section" aria-labelledby={`${id}-cover`} gap="small" className="journey-narrow">
          <h2 id={`${id}-cover`} className="font-heading-medium">Your cover</h2>
          <CoverTable ratedAnswers={quote.ratedAnswers} />
        </Stack>

        {/* The tick belongs to one exact quote. With a new key, the box starts again empty. */}
        <AcceptForm id={`${id}-form`} key={`${quote.id} ${state.answersVersion}`} quote={quote} totalPrice={totalPrice} />
      </Stack>
    </JourneyPage>
  );
}

/** The box. The footer submits it. Give it a new `key` for each quote and each saved change. */
function AcceptForm({ id, quote, totalPrice }: { id: string; quote: Quote; totalPrice: number }) {
  const { isPaymentOpen, actions } = useAtap();
  const router = useRouter();

  /** Only what the box shows. It starts ticked when Alex accepted this exact quote before. */
  const [ticked, setTicked] = useState(isPaymentOpen);
  const [hasError, setHasError] = useState(false);

  const accept = () => {
    if (!ticked) {
      // On the page before the focus moves, so a screen reader reads the box together with its error.
      flushSync(() => setHasError(true));
      focusField("accept");
      // The focus only brings the box into view. The error grows in below it, so in the middle there is room for it above the footer.
      document.getElementById(id)?.scrollIntoView({ block: "center" });
      return;
    }
    actions.accept();
    router.push("/payment");
  };

  return (
    <form
      id={id}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        accept();
      }}
    >
      <Checkbox
        id="accept"
        name="accept"
        label={`I accept this quote: ${pounds(quote.monthlyPrice)} a month for ${employeeCount(quote.ratedAnswers.employees)}, ${payments.count} payments, ${pounds(totalPrice)} in total.`}
        hint="If you change an answer later, we ask you to accept again."
        checked={ticked}
        onChange={(event) => {
          setTicked(event.target.checked);
          if (event.target.checked) setHasError(false);
        }}
        {...(hasError && { status: "danger", statusLabel: "Tick the box to accept this quote" })}
      />
    </form>
  );
}
