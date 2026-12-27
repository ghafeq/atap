"use client";

import type { ReactNode } from "react";
import { Button } from "@kit/button/button.tsx";
import { Stack } from "@layout/stack.tsx";
import "./problem-words.css";

export interface ProblemWordsProps {
  /** What stands above the title, such as "404" or the logo. */
  lead?: ReactNode;
  /** It is the `h1`. */
  title: string;
  description: string;
  /** The one way out. It stands right below the words. */
  action: { label: string; onPress: () => void };
}

/** What a page says when it cannot show what people came for. It stands in the middle of `<JourneyPanel fills>`. */
export function ProblemWords({ lead, title, description, action }: ProblemWordsProps) {
  return (
    <Stack as="main" id="content" tabIndex={-1} gap="large" className="problem-words">
      <div>
        {lead}
        <h1 className="font-heading-large" tabIndex={-1}>{title}</h1>
        <p className="text-secondary">{description}</p>
      </div>
      <div>
        <Button size="large" variant="primary" onClick={action.onPress}>{action.label}</Button>
      </div>
    </Stack>
  );
}
