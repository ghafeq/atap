"use client";

import { Alert } from "@kit/alert/alert.tsx";
import { AlertSlot } from "@kit/alert/alert-slot.tsx";
import { focusField } from "./focus-field.ts";
import "./error-summary.css";

export interface SummaryError {
  /** The id of the field. */
  field: string;
  message: string;
}

/** Lists the errors of a form from 2 errors on. The field itself already shows a single one. */
export function ErrorSummary({ errors }: { errors: readonly SummaryError[] }) {
  return (
    <AlertSlot>
      {errors.length > 1 && (
        <Alert status="danger" title={`Check ${errors.length} answers`}>
          <ul>
            {errors.map(({ field, message }) => (
              <li key={field}>
                <a
                  className="error-summary-link"
                  href={`#${field}`}
                  onClick={(event) => {
                    event.preventDefault();
                    focusField(field);
                  }}
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </Alert>
      )}
    </AlertSlot>
  );
}
