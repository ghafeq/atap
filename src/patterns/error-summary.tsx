"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { Link } from "@kit/link/link.tsx";
import { focusField } from "./focus-field.ts";

export interface SummaryError {
  /** The id of the field. */
  field: string;
  message: string;
}

export interface ErrorSummaryProps {
  errors: readonly SummaryError[];
  /** Default: "Check 2 answers", with the right number. */
  title?: string;
}

/** Lists the errors of a form from 2 errors on. The field itself already shows a single one. */
export function ErrorSummary({ errors, title = `Check ${errors.length} answers` }: ErrorSummaryProps) {
  return (
    <AlertSlot>
      {errors.length > 1 && (
        <Alert status="danger" title={title}>
          <ul>
            {errors.map(({ field, message }) => (
              <li key={field}>
                <Link
                  tone="inherit"
                  standalone
                  href={`#${field}`}
                  onClick={(event) => {
                    event.preventDefault();
                    focusField(field);
                  }}
                >
                  {message}
                </Link>
              </li>
            ))}
          </ul>
        </Alert>
      )}
    </AlertSlot>
  );
}
