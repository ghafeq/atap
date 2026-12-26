"use client";

import { Button } from "@kit/button/button.tsx";
import "@kit/shared/glass.css";
import { Container } from "@layout/container.tsx";
import "./navigation-footer.css";

export type FooterAction = {
  /** What happens next, such as "Continue" or "Pay £65". */
  label: string;
  /** An arrow after the words, for a button that says more than "Continue" and still leads to the next page. */
  trailingIcon?: "next";
  /** One short sentence beside the button about what comes after it, such as "You pay on the next page." */
  note?: string;
  /** Shows progress and ignores presses. */
  loading?: boolean;
  /** Such as "Processing your payment". */
  loadingLabel?: string;
} & (
  | {
      /** Submits the form with this id. The form stands in the page, not in the footer. */
      form: string;
      onPress?: undefined;
    }
  | { form?: undefined; onPress: () => void }
);

export interface NavigationFooterProps {
  /** Leave it out on the first page. */
  onBack?: () => void;
  /** The one main step of the page: Continue or submit. Leave it out while there is none. */
  action?: FooterAction;
}

/**
 * Back and the main button of a page, on glass that stays at the bottom of the panel.
 * JourneyPage puts it at the end of its panel. Guide: docs/design-language/layout/page-layouts.md#navigation-footer
 */
export function NavigationFooter({ onBack, action }: NavigationFooterProps) {
  if (!onBack && !action) return null;
  return (
    <footer className="navigation-footer glass">
      <Container width="reading" align="center">
        <div className="navigation-footer-buttons">
          {onBack && (
            <Button size="large" className="navigation-footer-back" leadingIcon="back" onClick={onBack}>Back</Button>
          )}
          {action?.note && <p className="navigation-footer-note font-body-small text-secondary">{action.note}</p>}
          {/* One button for every state, so it keeps the focus. */}
          {action && (
            <Button
              size="large"
              className="navigation-footer-action"
              variant="primary"
              type={action.form === undefined ? "button" : "submit"}
              form={action.form}
              trailingIcon={action.trailingIcon}
              loading={action.loading}
              loadingLabel={action.loadingLabel}
              onClick={action.onPress}
            >
              {action.label}
            </Button>
          )}
        </div>
      </Container>
    </footer>
  );
}
