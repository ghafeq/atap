"use client";

import { Container } from "@layout/container.tsx";
import { focusField } from "./focus-field.ts";
import "./site-header.css";

/** The "Skip to content" link and the name of the site. Every page has an element with the id `content`. */
export function SiteHeader() {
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
          <span className="site-name font-heading-medium">Atap</span>
        </Container>
      </header>
    </>
  );
}
