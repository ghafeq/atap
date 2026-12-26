"use client";

import type { ReactNode } from "react";
import { Button } from "@kit/button/button.tsx";
import { Stack } from "@layout/stack.tsx";
import "./page-main.css";

export interface PageMainProps {
  /** It is the `h1`. */
  title: string;
  description: string;
  /** Leave it out for a page without a Back button. */
  onBack?: () => void;
  /** What stands below the description. */
  children: ReactNode;
}

/** Back, the title, the description and the content, with space at the end of the page. Put it in a Container. */
export function PageMain({ title, description, onBack, children }: PageMainProps) {
  return (
    <Stack as="main" id="content" tabIndex={-1} gap="large" className="page-main">
      {onBack && <Button className="page-main-back" variant="ghost" leadingIcon="back" onClick={onBack}>Back</Button>}
      <Stack gap="small">
        <h1 className="font-heading-large" tabIndex={-1}>{title}</h1>
        <p>{description}</p>
      </Stack>
      {children}
    </Stack>
  );
}
