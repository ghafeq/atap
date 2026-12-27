"use client";

import type { ReactNode } from "react";
import { Stack } from "@layout/stack.tsx";
import "./page-main.css";

export interface PageMainProps {
  /** It is the `h1`. */
  title: string;
  description: string;
  /** What stands below the description. */
  children: ReactNode;
}

/** The title, the description and the content, with space at the end of the page. Put it in a Container. */
export function PageMain({ title, description, children }: PageMainProps) {
  return (
    <Stack as="main" id="content" tabIndex={-1} gap="large" className="page-main">
      {/* No gap: the line height of the title is space enough. */}
      <div>
        <h1 className="font-heading-large" tabIndex={-1}>{title}</h1>
        <p className="text-secondary">{description}</p>
      </div>
      {children}
    </Stack>
  );
}
