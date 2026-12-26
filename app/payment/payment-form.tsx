"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import "@kit/shared/visually-hidden.css";
import { Tabs } from "@kit/tabs/tabs.tsx";
import { MaskedInput } from "@kit/text-input/masked-input.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { Stack } from "@layout/stack.tsx";
import { payments, testCard } from "@/data/policy.ts";
import { type CardDraft, type CardError, cardFormOf, emptyCard, testCardDraft, validateCard } from "@/lib/card.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { ErrorSummary } from "@/patterns/error-summary.tsx";
import { focusField } from "@/patterns/focus-field.ts";
import { JourneyPage } from "@/patterns/journey-page.tsx";
import { QuotePaper } from "@/patterns/quote-paper.tsx";
import { useScrollToNotice } from "@/patterns/use-scroll-to-notice.ts";
import { useAtap } from "@/state/provider.tsx";
import { brandPicture } from "./brand-picture.ts";
import "./payment-form.css";

/** Only the card has something to fill in. The others open their own window in a real shop. */
type Method = "card" | "paypal" | "apple-pay";
const methodNames = { paypal: "PayPal", "apple-pay": "Apple Pay" } as const;

export function PaymentForm({ title }: { title: string }) {
  const { state, isPaymentWorking, totalPrice, actions } = useAtap();
  const { answers, quote, request } = state;
  const router = useRouter();

  /** Card details stay here. They never go to the state, the storage or the service. */
  const [card, setCard] = useState(emptyCard);
  const [method, setMethod] = useState<Method>("card");
  const [errors, setErrors] = useState<readonly CardError[]>([]);

  const form = useId();
  const hasFailed = request?.kind === "payment" && request.status === "failed";
  const notice = useScrollToNotice(hasFailed);

  // The route guard moves Alex. These three are there together.
  if (!quote || totalPrice === null || !answers.business) return null;

  const price = pounds(quote.monthlyPrice);

  const { brand, name: brandName, mask, codeLength } = cardFormOf(card.cardNumber);

  const edit = (change: Partial<CardDraft>) => {
    setCard((typed) => ({ ...typed, ...change }));
    setErrors((shown) => shown.filter(({ field }) => !(field in change)));
  };

  const pay = () => {
    if (isPaymentWorking) return;
    if (method !== "card") {
      actions.pay();
      return;
    }
    const found = validateCard(card);
    // On the page before the focus moves, so a screen reader reads the field together with its error.
    flushSync(() => setErrors(found));
    const first = found[0];
    if (!first) {
      actions.pay();
      return;
    }
    focusField(first.field);
    // The error summary still opens above the field. In the middle, the field stays in sight when that moves it down.
    document.getElementById(first.field)?.scrollIntoView({ block: "center" });
  };

  /** What all four fields share. They have no `name`, so a form can never put them in the address. */
  const fieldProps = (field: keyof CardDraft) => {
    const error = errors.find((shown) => shown.field === field);
    return {
      id: field,
      size: "large",
      autoComplete: "off",
      readOnly: isPaymentWorking,
      value: card[field],
      status: error && "danger",
      statusLabel: error?.message,
    } as const;
  };

  const cardFields = (
    <Stack gap="large">
      <Alert
        // Grey, as the note about staff: it only informs.
        status="neutral"
        title="Demo payment"
        action={
          <Button
            size="large"
            disabled={isPaymentWorking}
            onClick={() => edit(testCardDraft(answers.business?.contactName ?? ""))}
          >
            Fill in the test card
          </Button>
        }
      >
        <p>No real money is taken. Use only the test card below.</p>
        <p>Card {testCard.number}, expiry {testCard.expiry}, security code {testCard.securityCode}</p>
      </Alert>
      <ErrorSummary errors={errors} title={`Check ${errors.length} card details`} />
      <div>
        <MaskedInput
          {...fieldProps("cardNumber")}
          label="Card number"
          mask={mask}
          picture={brandPicture(brand)}
          placeholder={`e.g. ${testCard.number}`}
          inputMode="numeric"
          monospaced
          onValueChange={(cardNumber) => {
            // The code of American Express is longer. What no longer fits goes away, so nothing hides in the field.
            const { codeLength: fits } = cardFormOf(cardNumber);
            edit(card.securityCode.length > fits ? { cardNumber, securityCode: card.securityCode.slice(0, fits) } : { cardNumber });
          }}
        />
        {/* The logo in words. */}
        <p role="status" className="visually-hidden">{brandName}</p>
      </div>
      <div className="payment-card-row">
        <MaskedInput
          {...fieldProps("expiry")}
          label="Expiry date"
          hint="Month and year"
          mask="00/00"
          placeholder={`e.g. ${testCard.expiry}`}
          inputMode="numeric"
          onValueChange={(expiry) => edit({ expiry })}
        />
        <MaskedInput
          {...fieldProps("securityCode")}
          label="Security code"
          hint={codeLength === 4 ? "The 4 digits on the front" : "The 3 digits on the back"}
          mask={"0".repeat(codeLength)}
          placeholder={codeLength === 4 ? "e.g. 1234" : `e.g. ${testCard.securityCode}`}
          inputMode="numeric"
          onValueChange={(securityCode) => edit({ securityCode })}
        />
      </div>
      <TextInput
        {...fieldProps("cardName")}
        label="Name on card"
        placeholder="e.g. Alex Morgan"
        onChange={(event) => edit({ cardName: event.target.value })}
      />
    </Stack>
  );

  return (
    <JourneyPage
      title={title}
      description={`You accepted ${price} a month for ${employeeCount(quote.ratedAnswers.employees)}. Pay the first month to start your policy.`}
      onBack={() => router.push("/quote")}
      action={{
        label: hasFailed ? "Try again" : method === "card" ? `Pay ${price}` : `Pay ${price} with ${methodNames[method]}`,
        form,
        loading: isPaymentWorking,
        loadingLabel: "Processing your payment",
      }}
      paper={<QuotePaper businessName={answers.business.businessName} quote={quote} total={totalPrice} isCurrent dueToday />}
    >
      <Card as="section" className="journey-narrow" title="Due today" headingLevel={2}>
        <Stack gap="small">
          <p className="font-value-large">{price}</p>
          <p className="text-secondary">
            For {employeeCount(quote.ratedAnswers.employees)}. Then {payments.count - 1} monthly payments of {price}. {pounds(totalPrice)} in total.
          </p>
        </Stack>
      </Card>

      <form
        id={form}
        noValidate
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          pay();
        }}
      >
        <Stack gap="large">
          <Tabs
            label="Pay with"
            value={method}
            onValueChange={setMethod}
            tabs={[
              { value: "card", label: "Card", picture: brandPicture(null), disabled: isPaymentWorking && method !== "card", content: cardFields },
              ...(["paypal", "apple-pay"] as const).map((other) => ({
                value: other,
                label: methodNames[other],
                picture: `/payment/${other}.svg`,
                disabled: isPaymentWorking && method !== other,
                content: <OtherMethod method={other} price={price} />,
              })),
            ]}
          />
          <div ref={notice}>
            <AlertSlot>
              {hasFailed && (
                <Alert status="danger" title="Your payment did not go through">
                  No money was taken. Your quote is still accepted. Please try again.
                </Alert>
              )}
            </AlertSlot>
          </div>
        </Stack>
      </form>
    </JourneyPage>
  );
}

/** PayPal and Apple Pay have their own window. This demo has none, and says so. */
function OtherMethod({ method, price }: { method: keyof typeof methodNames; price: string }) {
  const name = methodNames[method];
  return (
    <Card compact>
      <Stack gap="small">
        <img className="payment-other-logo" src={`/payment/${method}.svg`} alt="" />
        <p className="fw-medium">Pay {price} with {name}</p>
        <p className="text-secondary">
          In a real shop, {name} opens next and you approve the payment there. This demo skips that step. No real money is taken.
        </p>
      </Stack>
    </Card>
  );
}
