"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { AnswerSummary } from "@/patterns/answer-summary.tsx";
import { JourneyPage } from "@/patterns/journey-page.tsx";
import { useScrollToNotice } from "@/patterns/use-scroll-to-notice.ts";
import { useAtap } from "@/state/provider.tsx";
import { useOpenQuestion } from "../use-open-question.ts";

export function CheckAnswers({ title }: { title: string }) {
  const { state, actions } = useAtap();
  const { answers, quote } = state;
  const router = useRouter();
  const openQuestion = useOpenQuestion();

  // With a quote, a request belongs to /quote.
  const request = !quote && state.request?.kind === "quote" ? state.request.status : null;
  /** True once the first quote is on its way here. It stays true when the quote arrives. */
  const [waited, setWaited] = useState(false);
  const waits = request === "working" || (quote !== null && waited);
  if (waits !== waited) setWaited(waits);

  // A quote that was already there when the page opened moves nobody, so the browser Back button works.
  const arrived = quote !== null && waits;
  useEffect(() => {
    if (arrived) router.push("/quote");
  }, [arrived, router]);

  /** Alex came back. While the page moves on to /quote it keeps its look, so nothing flashes. */
  const hasQuote = quote !== null && !arrived;

  const notice = useScrollToNotice(request === "failed" || request === "no-demo-price");

  return (
    <JourneyPage
      title={title}
      description={hasQuote
        ? "You already have a quote. Change your answers there."
        : "Make sure everything is right. Your price depends on it."}
      onBack={() => router.push("/cover")}
      action={{
        label: hasQuote ? "Go to my quote" : request === "failed" ? "Try again" : "Get my quote",
        loading: waits,
        loadingLabel: "Preparing your quote",
        onPress: hasQuote ? () => router.push("/quote") : actions.askForQuote,
      }}
    >
      <AnswerSummary answers={answers} onEdit={hasQuote ? undefined : openQuestion} />
      {/* At the end and not at the top: it stands just above the button in the footer. */}
      <div ref={notice}>
        <AlertSlot>
          {request === "failed" ? (
            <Alert status="danger" title="We could not prepare your quote">
              Your answers are saved. Please try again.
            </Alert>
          ) : request === "no-demo-price" && (
            <Alert status="warning" title="We have no demo price for these answers">
              Your answers are saved. This demo has prices only for the Willow Bakery example. Edit your cover, or your size and claims, and try again.
            </Alert>
          )}
        </AlertSlot>
      </div>
    </JourneyPage>
  );
}
