import { type ReactNode, useId } from "react";
import { Stack } from "@layout/stack.tsx";

export interface SectionProps {
  title: string;
  /** Use 3 below an `h2`, such as the title of a drawer. Default: 2. */
  headingLevel?: 2 | 3;
  /** `group` for fields that belong together in a form. Default: a `section`. */
  role?: "group";
  className?: string;
  children: ReactNode;
}

/** A part of a page with its own heading and no box. A part with a box is a Card with a `title`. */
export function Section({ title, headingLevel = 2, role, className, children }: SectionProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <Stack as={role ? "div" : "section"} role={role} aria-labelledby={id} gap="medium" className={className}>
      <Heading id={id} className="font-heading-medium">{title}</Heading>
      {children}
    </Stack>
  );
}
