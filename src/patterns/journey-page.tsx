"use client";

import type { ReactNode } from "react";
import { Container } from "@layout/container.tsx";
import { type NavigationFooterProps, NavigationFooter } from "./navigation-footer.tsx";
import { PageMain, type PageMainProps } from "./page-main.tsx";
import "./journey-page.css";

export interface JourneyPageProps extends PageMainProps, NavigationFooterProps {
  /**
   * A Paper that stands beside the panel on a large screen. Below that it is not there,
   * so give what it says to the page too, in a part with the class `journey-narrow`.
   */
  paper?: ReactNode;
}

/** One page of the journey: a white panel with its own footer, and a document beside it. It stands in JourneyShell. */
export function JourneyPage({ paper, onBack, action, ...main }: JourneyPageProps) {
  return (
    <div className="journey-page">
      <div className="journey-panel">
        <Container width="reading" align="center">
          <PageMain {...main} />
        </Container>
        <NavigationFooter onBack={onBack} action={action} />
      </div>
      {paper && <div className="journey-paper">{paper}</div>}
    </div>
  );
}
