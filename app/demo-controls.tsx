"use client";

import { useState } from "react";
import { Button } from "@kit/button/button.tsx";
import { Card } from "@kit/card/card.tsx";
import { Drawer } from "@kit/drawer/drawer.tsx";
import { Row } from "@layout/row.tsx";
import { Stack } from "@layout/stack.tsx";
import { testCard } from "@/data/policy.ts";
import { correctedEmployees, sampleAnswers } from "@/data/sample.ts";
import { employeeCount } from "@/lib/format.ts";
import { FactList } from "@kit/fact-list/fact-list.tsx";
import { useAtap } from "@/state/provider.tsx";
import type { RequestKind } from "@/state/types.ts";

const { businessName } = sampleAnswers.business;
const { employees } = sampleAnswers.details;

/** What to do, and what then happens. */
const thingsToTry = [
  { id: "correct", label: `Change ${employees} employees to ${correctedEmployees} on Your quote`, value: "The price goes up" },
  { id: "no-price", label: "Save 3 employees", value: "There is no demo price" },
  { id: "error", label: "Type -1 or 2.5 employees", value: "You see an error" },
  { id: "return", label: "Close the tab and open the site again", value: "Your answers are still there" },
];

const testCardFacts = [
  { id: "number", label: "Card number", value: testCard.number },
  { id: "expiry", label: "Expiry date", value: testCard.expiry },
  { id: "code", label: "Security code", value: testCard.securityCode },
  { id: "name", label: "Name on card", value: "Any name" },
];

const nothingPressed: Record<RequestKind, boolean> = { quote: false, payment: false };

/** Help for reviewers, on every page. It never skips a step, and never makes a quote or a purchase. */
export function DemoControls() {
  const { state, actions } = useAtap();
  const [open, setOpen] = useState(false);
  /** Which failures were asked for since the drawer opened. */
  const [pressed, setPressed] = useState(nothingPressed);

  const failNext = (kind: RequestKind) => {
    actions.failNext(kind);
    setPressed((before) => ({ ...before, [kind]: true }));
  };

  /** For the `status` and `statusLabel` of a Button. */
  const resultOf = (kind: RequestKind) =>
    pressed[kind] ? ({ status: "success", statusLabel: `The next ${kind} will fail` } as const) : {};

  return (
    // The printed copy is for Alex, not for reviewers. This also hides the open drawer.
    <div className="no-print">
      <Button
        size="large"
        variant="shimmer"
        disabled={state.status === "loading"}
        onClick={() => {
          setPressed(nothingPressed);
          setOpen(true);
        }}
      >
        Demo controls
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        size="medium"
        title="Demo controls"
        description="For reviewers. A real product does not have this."
      >
        <Stack gap="small">
          {!state.quote && (
            <Card
              as="section"
              compact
              title="Sample answers"
              description={`${businessName}, with ${employeeCount(employees)}. You still press Continue on each page.`}
              action={
                <Button
                  size="medium"
                  aria-label="Fill in sample answers"
                  onClick={() => {
                    actions.fillSample();
                    setOpen(false);
                  }}
                >
                  Fill in
                </Button>
              }
            />
          )}

          {!state.purchase && (
            <>
              <Card as="section" compact title="Failures" description={'Each one works once. After that, "Try again" works.'}>
                {/* `loading={false}` puts the place for the announcement on the page before the press. */}
                <Row>
                  <Button size="medium" loading={false} {...resultOf("quote")} onClick={() => failNext("quote")}>
                    Fail the next quote
                  </Button>
                  <Button size="medium" loading={false} {...resultOf("payment")} onClick={() => failNext("payment")}>
                    Fail the next payment
                  </Button>
                </Row>
              </Card>
              <Card as="section" compact title="Test card">
                <FactList facts={testCardFacts} />
              </Card>
              <Card as="section" compact title="Things to try">
                <FactList facts={thingsToTry} />
              </Card>
            </>
          )}

          <Card
            as="section"
            compact
            title="Start again"
            description="Deletes the answers, the quote and the policy in this browser."
            action={
              <Button
                size="medium"
                variant="danger"
                aria-label="Start again and delete everything"
                onClick={() => {
                  actions.startAgain();
                  // A full reload also removes what lives only in a page, such as typed card details and errors.
                  window.location.assign("/");
                }}
              >
                Start again
              </Button>
            }
          />
        </Stack>
      </Drawer>
    </div>
  );
}
