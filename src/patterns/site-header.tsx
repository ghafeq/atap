"use client";

import type { ReactNode } from "react";
import { Container } from "@layout/container.tsx";
import { Row } from "@layout/row.tsx";
import { focusField } from "./focus-field.ts";
import "./site-header.css";

export interface SiteHeaderProps {
  /** Stands at the end of the line, such as a small Button. */
  action?: ReactNode;
}

/** The "Skip to content" link and the logo, which is also the browser tab icon. Every page has an element with the id `content`. */
export function SiteHeader({ action }: SiteHeaderProps) {
  return (
    <>
      <a
        className="skip-link"
        href="#content"
        onClick={(event) => {
          // A new "#content" address would break the browser Back button, because the router does not know it.
          event.preventDefault();
          focusField("content");
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <Container width="reading" align="center">
          <Row justify="between">
            <img className="site-logo" src="/icon.svg" alt="Atap" />
            {action}
          </Row>
        </Container>
      </header>
    </>
  );
}
