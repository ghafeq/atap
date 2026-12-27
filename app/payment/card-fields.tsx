"use client";

import "@kit/shared/visually-hidden.css";
import { MaskedInput } from "@kit/text-input/masked-input.tsx";
import { TextInput } from "@kit/text-input/text-input.tsx";
import { Grid } from "@layout/grid.tsx";
import { Stack } from "@layout/stack.tsx";
import { testCard } from "@/data/policy.ts";
import { type CardDraft, cardFormOf, cardMask, cardNumberChange } from "@/lib/card.ts";
import { ErrorSummary } from "@/patterns/error-summary.tsx";
import { paymentLogos } from "./payment-logos.ts";
import type { CardFormState } from "./use-card.ts";

export interface CardFieldsProps extends Pick<CardFormState, "card" | "errors" | "edit"> {
  readOnly: boolean;
}

export function CardFields({ card, errors, edit, readOnly }: CardFieldsProps) {
  const { brand, name: brandName, codeLength } = cardFormOf(card.cardNumber);

  /** What all four fields share. They have no `name`, so a form can never put them in the address. */
  const fieldProps = (field: keyof CardDraft) => {
    const error = errors.find((shown) => shown.field === field);
    return {
      id: field,
      size: "large",
      autoComplete: "off",
      readOnly,
      value: card[field],
      status: error && "danger",
      statusLabel: error?.message,
    } as const;
  };

  return (
    <Stack gap="large">
      <ErrorSummary count={errors.length} noun="card details" />
      <div>
        <MaskedInput
          {...fieldProps("cardNumber")}
          label="Card number"
          mask={cardMask}
          // No logo until the first digits say the brand.
          logo={brand && paymentLogos[brand]}
          placeholder={`e.g. ${testCard.number}`}
          inputMode="numeric"
          monospaced
          onValueChange={(cardNumber) => edit(cardNumberChange(card, cardNumber))}
        />
        {/* The logo in words. */}
        <p role="status" className="visually-hidden">{brandName}</p>
      </div>
      <Grid type="fields">
        <MaskedInput
          {...fieldProps("expiry")}
          label="Expiry date"
          hint="Month and year"
          mask="00/00"
          placeholder={`e.g. ${testCard.expiry}`}
          inputMode="numeric"
          onValueChange={(expiry) => edit({ expiry })}
        />
        <MaskedInput
          {...fieldProps("securityCode")}
          label="Security code"
          hint={codeLength === 4 ? "The 4 digits on the front" : "The 3 digits on the back"}
          mask={"0".repeat(codeLength)}
          placeholder={codeLength === 4 ? "e.g. 1234" : `e.g. ${testCard.securityCode}`}
          inputMode="numeric"
          onValueChange={(securityCode) => edit({ securityCode })}
        />
      </Grid>
      <TextInput
        {...fieldProps("cardName")}
        label="Name on card"
        placeholder="e.g. Alex Morgan"
        onChange={(event) => edit({ cardName: event.target.value })}
      />
    </Stack>
  );
}
