"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Button } from "@kit/button/button.tsx";
import { Container } from "@layout/container.tsx";
import { Stack } from "@layout/stack.tsx";
import { AnswerTables } from "@/patterns/answer-tables.tsx";
import { CoverTable } from "@/patterns/cover-table.tsx";
import { PageMain } from "@/patterns/page-main.tsx";
import { useAtap } from "@/state/provider.tsx";
import { pagesWithChanges } from "@/state/rules.ts";
import type { PageId } from "@/state/types.ts";
import { EditDrawer } from "./edit-drawer.tsx";
import { PriceCard } from "./price-card.tsx";
import "./quote-review.css";

interface Edit {
  /** New each time, so the drawer starts without old errors. */
  id: number;
  page: PageId;
  startAtEmployees: boolean;
  /** Opened with "Continue editing". That button goes away, so it cannot get the focus back. */
  fromNotice: boolean;
  /** False while the drawer leaves. */
  open: boolean;
}

export function QuoteReview({ title }: { title: string }) {
  const { state, isPriceCurrent, isPaymentWorking, actions } = useAtap();
  const { answers, quote } = state;
  const router = useRouter();
  const id = useId();

  const priceCard = useRef<HTMLDivElement>(null);
  const [edit, setEdit] = useState<Edit | null>(null);
  const priceTakesFocus = useRef(false);
  const isEditing = edit?.open ?? false;

  const unsavedPages = pagesWithChanges(state);
  const firstUnsaved = unsavedPages[0];

  const openEdit = (page: PageId, { startAtEmployees = false, fromNotice = false } = {}) =>
    setEdit((last) => ({ id: (last?.id ?? 0) + 1, page, startAtEmployees, fromNotice, open: true }));
  const closeEdit = () => setEdit((last) => last && { ...last, open: false });

  // The drawer gives the focus back to the Edit button when it closes. This effect runs after that.
  useEffect(() => {
    if (isEditing || !priceTakesFocus.current) return;
    priceTakesFocus.current = false;
    priceCard.current?.focus();
  }, [isEditing]);

  // The route guard moves Alex. These two are there together.
  if (!quote || !answers.business) return null;

  return (
    <Container width="reading" align="center">
      <PageMain
        title={title}
        description={`For ${answers.business.businessName}. Check the price, the cover and your answers.`}
      >
        <Stack gap="section">
          <Stack gap="medium">
            <AlertSlot>
              {firstUnsaved && !isEditing && (
                <Alert
                  status="warning"
                  title="You have changes that are not saved"
                  action={
                    <>
                      {!isPaymentWorking && (
                        <Button size="small" onClick={() => openEdit(firstUnsaved, { fromNotice: true })}>
                          Continue editing
                        </Button>
                      )}
                      <Button
                        size="small"
                        onClick={() => {
                          // The notice speaks about all changes, so none stays behind.
                          for (const page of unsavedPages) actions.cancelEdit(page);
                          // The pressed button goes away.
                          priceCard.current?.focus();
                        }}
                      >
                        Discard changes
                      </Button>
                    </>
                  }
                >
                  Your price does not include them yet.
                </Alert>
              )}
            </AlertSlot>
            <PriceCard
              ref={priceCard}
              onEditEmployees={isPaymentWorking ? undefined : () => openEdit("details", { startAtEmployees: true })}
              onTryAgain={() => {
                actions.askForQuote();
                // The pressed button goes away.
                priceCard.current?.focus();
              }}
            />
          </Stack>

          {/* The note stands close to the cover, because it says what the cover leaves out. */}
          <Stack gap="large">
            <Stack as="section" aria-labelledby={`${id}-cover`} gap="small">
              <h2 id={`${id}-cover`} className="font-heading-medium">Your cover</h2>
              {!isPriceCurrent && <p>This is the cover in your old quote.</p>}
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
            <AnswerTables
              answers={answers}
              headingLevel={3}
              onEdit={isPaymentWorking ? undefined : (page) => openEdit(page)}
            />
          </Stack>

          {isPriceCurrent ? (
            <Stack gap="medium">
              <p>You pay nothing yet. Next, you accept this quote.</p>
              <Button variant="primary" size="large" fullWidthOnPhone onClick={() => router.push("/accept")}>Continue</Button>
            </Stack>
          ) : (
            <p>You can continue when you have a new price.</p>
          )}
        </Stack>
      </PageMain>
      {edit && (
        <EditDrawer
          key={edit.id}
          page={edit.page}
          open={edit.open}
          startAtEmployees={edit.startAtEmployees}
          onCancel={() => {
            priceTakesFocus.current = edit.fromNotice;
            closeEdit();
          }}
          onSaved={() => {
            // Only these answers can change the price. Alex can start far down the page and must see the new one.
            priceTakesFocus.current = edit.fromNotice || edit.page === "cover" || edit.page === "details";
            closeEdit();
          }}
        />
      )}
    </Container>
  );
}
