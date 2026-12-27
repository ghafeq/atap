"use client";

import "./base-styles.ts";
import { JourneyPanel } from "@/patterns/journey-page.tsx";
import { ProblemWords } from "@/patterns/problem-words.tsx";

/** The frame around the pages broke, so this stands in for the whole layout: no steps, no Demo controls and no saved state. */
export default function GlobalErrorPage() {
  return (
    <html lang="en-GB">
      <body className="font-body">
        <title>Something went wrong | Atap</title>
        <JourneyPanel fills>
          <ProblemWords
            // The logo of the frame is gone too.
            lead={<img className="problem-logo" src="/icon.svg" alt="Atap" />}
            title="Something went wrong"
            description="Atap did not open. The answers you saved are still in this browser."
            action={{ label: "Try again", onPress: () => window.location.reload() }}
          />
        </JourneyPanel>
      </body>
    </html>
  );
}
