"use client";

import { JourneyPanel } from "@/patterns/journey-page.tsx";
import { ProblemWords } from "@/patterns/problem-words.tsx";

/** A page that broke. The steps and Demo controls still stand around it, so "Start again" works too. */
export default function ErrorPage() {
  return (
    <JourneyPanel fills>
      <ProblemWords
        title="Something went wrong"
        description="This page did not open. The answers you saved are still in this browser."
        // A full reload, because it also gets files that did not arrive.
        action={{ label: "Try again", onPress: () => window.location.reload() }}
      />
    </JourneyPanel>
  );
}
