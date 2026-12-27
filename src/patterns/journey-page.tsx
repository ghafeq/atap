"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Container } from "@layout/container.tsx";
import { type NavigationFooterProps, NavigationFooter } from "./navigation-footer.tsx";
import { PageMain, type PageMainProps } from "./page-main.tsx";
import "@kit/shared/arrive.css";
import "./journey-page.css";

export interface JourneyPageProps extends PageMainProps, NavigationFooterProps {
  /**
   * A Paper that stands beside the panel on a large screen. Below that it is not there,
   * so give what it says to the page too, in a part with the class `journey-narrow`.
   */
  paper?: ReactNode;
  /** Which document it is. A new one rises into its place, and one that was there on the page before stays still. */
  paperKind?: "quote" | "receipt";
}

/** The document on the last page that showed. Not in the state: it only decides if something moves. */
let lastPaper: JourneyPageProps["paperKind"];

/** One page of the journey: a white panel with its own footer, and a document beside it. It stands in JourneyShell. */
export function JourneyPage({ paper, paperKind, onBack, action, ...main }: JourneyPageProps) {
  const [arrives] = useState(() => paperKind !== undefined && paperKind !== lastPaper);
  useEffect(() => {
    lastPaper = paperKind;
  }, [paperKind]);

  return (
    <JourneyPanel
      footer={<NavigationFooter onBack={onBack} action={action} />}
      beside={paper && <div className="journey-paper arrive" data-arrives={arrives || undefined}>{paper}</div>}
    >
      <PageMain {...main} />
    </JourneyPanel>
  );
}

export interface JourneyPanelProps {
  children: ReactNode;
  footer?: ReactNode;
  /** What stands beside the panel. */
  beside?: ReactNode;
  /** The content takes all the width and height of the panel, such as on the 404 page. */
  fills?: boolean;
}

/** The white panel alone. A page uses JourneyPage. */
export function JourneyPanel({ children, footer, beside, fills = false }: JourneyPanelProps) {
  return (
    <div className="journey-page">
      <div className="journey-panel" data-fills={fills || undefined}>
        <Container width={fills ? "full" : "reading"} align="center">{children}</Container>
        {footer}
      </div>
      {beside}
    </div>
  );
}
