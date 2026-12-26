"use client";

import { type ReactNode, useId, useState } from "react";
import { Button } from "@kit/button/button.tsx";
import { Drawer } from "@kit/drawer/drawer.tsx";
import { Stack } from "@layout/stack.tsx";
import { testCard } from "@/data/policy.ts";
import { correctedEmployees, sampleAnswers } from "@/data/sample.ts";
import { employeeCount } from "@/lib/format.ts";
import { useAtap } from "@/state/provider.tsx";
import type { RequestKind } from "@/state/types.ts";
import "./demo-controls.css";

const { businessName } = sampleAnswers.business;
const { employees } = sampleAnswers.details;

const nothingPressed: Record<RequestKind, boolean> = { quote: false, payment: false };

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <Stack as="section" aria-labelledby={id} gap="small">
      <h3 id={id} className="font-heading-small">{title}</h3>
      {children}
    </Stack>
  );
}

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
    <div className="demo-controls">
      <Button
        size="large"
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
        <Stack gap="large">
          {!state.quote && (
            <Section title="Sample answers">
              <p className="text-secondary">
                Fills the four question pages with the answers of {businessName}, with {employeeCount(employees)}. You still press Continue on each page.
              </p>
              <div>
                <Button
                  size="large"
                  onClick={() => {
                    actions.fillSample();
                    setOpen(false);
                  }}
                >
                  Fill in sample answers
                </Button>
              </div>
            </Section>
          )}

          {!state.purchase && (
            <>
              <Section title="Failures">
                <p className="text-secondary">Each one works once. After that, "Try again" works.</p>
                {/* `loading={false}` puts the place for the announcement on the page before the press. */}
                <div>
                  <Button size="large" loading={false} {...resultOf("quote")} onClick={() => failNext("quote")}>
                    Fail the next quote
                  </Button>
                </div>
                <div>
                  <Button size="large" loading={false} {...resultOf("payment")} onClick={() => failNext("payment")}>
                    Fail the next payment
                  </Button>
                </div>
              </Section>

              <Section title="Things to try">
                <ul>
                  <li>Correct the employees from {employees} to {correctedEmployees} on the Quote page.</li>
                  <li>Type -1 or 2.5 employees to see an error.</li>
                  <li>Save 3 employees to see that there is no demo price.</li>
                  <li>Close the tab and open the site again to continue.</li>
                  <li>Pay with the test card {testCard.number}.</li>
                </ul>
              </Section>
            </>
          )}

          <Section title="Start again">
            <p className="text-secondary">Deletes the answers, the quote and the policy in this browser.</p>
            <div>
              <Button
                size="large"
                variant="danger"
                onClick={() => {
                  actions.startAgain();
                  // A full reload also removes what lives only in a page, such as typed card details and errors.
                  window.location.assign("/");
                }}
              >
                Start again
              </Button>
            </div>
          </Section>
        </Stack>
      </Drawer>
    </div>
  );
}
