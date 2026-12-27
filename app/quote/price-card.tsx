"use client";

import { type RefObject, useState } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { StatusTag } from "@kit/status-tag/status-tag.tsx";
import { FactList } from "@kit/fact-list/fact-list.tsx";
import { Row } from "@layout/row.tsx";
import { Stack } from "@layout/stack.tsx";
import { coverFacts, payments } from "@/data/policy.ts";
import { correctedEmployees, sampleAnswers } from "@/data/sample.ts";
import { employeeCount, pounds } from "@/lib/format.ts";
import { useAtap } from "@/state/provider.tsx";
import { priceStatus, totalPrice as yearlyPrice } from "@/state/rules.ts";
import type { PriceChange, Quote } from "@/state/types.ts";
import { PriceWash } from "./price-wash.tsx";
import { RollingValue } from "./rolling-value.tsx";
import "./price-card.css";

/** Demo prices differ only by the number of employees, so that is always the reason. */
function changeSentence({ amount, direction, employeesBefore, employeesNow }: PriceChange): string {
  return `${pounds(amount)} ${direction === "up" ? "more" : "less"} than before, for ${employeeCount(employeesNow)} instead of ${employeesBefore.toLocaleString("en-GB")}. Same cover.`;
}

export interface PriceCardProps {
  /** The page moves the focus here when the price changes. */
  ref: RefObject<HTMLDivElement | null>;
  /** Leave it out while nothing can be edited. */
  onEditEmployees?: () => void;
  onTryAgain: () => void;
}

/** The price of the quote, and whether it still belongs to the answers. */
export function PriceCard({ ref, onEditEmployees, onTryAgain }: PriceCardProps) {
  const { state, totalPrice, priceChange } = useAtap();
  const { answers, quote, previousQuote } = state;
  // Only a price that arrives while people look at this page moves. After a reload, everything stands still.
  const [seen, setSeen] = useState<{ quote: Quote | null; from: Quote | null }>({ quote, from: null });
  if (quote?.id !== seen.quote?.id) setSeen({ quote, from: seen.quote });
  const from = quote?.id === seen.quote?.id ? seen.from : seen.quote;

  if (!quote || totalPrice === null || !answers.details) return null;

  const price = priceStatus(state);
  const isOffer = price === "current" || price === "working";
  const change = price === "current" ? priceChange : null;
  const quotedFor = quote.ratedAnswers.employees;
  const employees = answers.details.employees;

  const tag =
    price === "working" ? <StatusTag size="large" loading>Updating</StatusTag>
    : price !== "current" && <StatusTag size="large" loading={false} status="warning">Out of date</StatusTag>;

  return (
    // Colour means: this is our offer. A price that does not count any more loses it, and only the white card stays.
    <div ref={ref} className="price-offer" data-offer={isOffer || undefined} role="group" aria-label="Your price" tabIndex={-1}>
      {isOffer && <PriceWash key={price === "current" ? quote.id : "working"} isNew={price === "current" && from !== null} />}
      <Card
        compact
        title="Your price"
        headingLevel={2}
        action={onEditEmployees && <Button variant="ghost" leadingIcon="edit" onClick={onEditEmployees}>Edit employees</Button>}
        footer={price === "failed" && <Button size="large" variant="primary" onClick={onTryAgain}>Try again</Button>}
      >
        <Stack gap="medium">
          <Stack gap="xsmall">
            <Row gap="small">
              <p>
                {price === "current"
                  ? <span className="font-value-large"><RollingValue key={quote.id} value={quote.monthlyPrice} from={from?.monthlyPrice ?? null} format={pounds} /></span>
                  : <s className="font-value-large font-previous">{pounds(quote.monthlyPrice)}</s>}
                {" "}<span className="text-secondary">a month</span>
              </p>
              {tag}
            </Row>
            {/* Always on the page, so a screen reader hears the reason when it arrives. It stays, because people need it to decide. */}
            <div role="status" className="font-body-small text-secondary">
              {change && previousQuote && (
                <>
                  {/* Below the new price and not beside it, or it looks like a part of it. */}
                  <p>Before: {pounds(previousQuote.monthlyPrice)} a month</p>
                  <p>{changeSentence(change)}</p>
                </>
              )}
            </div>
            {price !== "current" && (
              <p className="text-secondary">
                {employees === quotedFor
                  ? "You changed your answers, so this price no longer applies."
                  : `This price was for ${employeeCount(quotedFor)}. You now have ${employeeCount(employees)}.`}
              </p>
            )}
          </Stack>
          <AlertSlot>
            {price === "failed" ? (
              <Alert status="danger" title="We could not update your price">
                Your changes are saved. Please try again. You can buy when you have a new price.
              </Alert>
            ) : price === "no-demo-price" ? (
              <Alert status="warning" title="We have no demo price for these answers">
                Your changes are saved. This demo has prices only for the Willow Bakery example, with {sampleAnswers.details.employees} or {correctedEmployees} employees. Edit your answers to go on.
              </Alert>
            ) : null}
          </AlertSlot>
        </Stack>
      </Card>
      {/* On the colour below the card. They are there only while there is a price to accept. */}
      {price === "current" && (
        <Stack gap="small" className="price-facts">
          <FactList
            layout="columns"
            facts={[
              {
                id: "employees",
                label: "Employees",
                value: <RollingValue key={quote.id} value={quotedFor} from={from?.ratedAnswers.employees ?? null} format={(count) => count.toLocaleString("en-GB")} />,
                strong: true,
              },
              {
                id: "dueNow",
                label: "Due today",
                value: <RollingValue key={quote.id} value={quote.monthlyPrice} from={from?.monthlyPrice ?? null} format={pounds} />,
                strong: true,
              },
              {
                id: "total",
                label: "Total for the year",
                value: <RollingValue key={quote.id} value={totalPrice} from={from && yearlyPrice(from.monthlyPrice)} format={pounds} />,
                strong: true,
              },
            ]}
          />
          {/* The document beside the panel says the same, so these lines are only there without it. */}
          <div className="journey-narrow">
            <p className="font-body-small text-secondary">{payments.count} monthly payments.{payments.extraFees === 0 && " No extra fees."}</p>
            {/* The cover stands below the first screen, and Accept is always in sight. */}
            <p>Not covered: {coverFacts.exclusionsInShort}.</p>
          </div>
        </Stack>
      )}
    </div>
  );
}
