import { Card } from "@kit/card/card.tsx";
import { Logo } from "@kit/icon/logo.tsx";
import { Row } from "@layout/row.tsx";
import { Stack } from "@layout/stack.tsx";
import { paymentLogos } from "./payment-logos.ts";

export const otherMethods = { paypal: "PayPal", "apple-pay": "Apple Pay" } as const;
export type OtherMethodId = keyof typeof otherMethods;

/** PayPal and Apple Pay have their own window. This demo has none, and says so. */
export function OtherMethod({ method, price }: { method: OtherMethodId; price: string }) {
  const name = otherMethods[method];
  return (
    <Card compact>
      <Stack gap="small">
        <Row>
          <Logo logo={paymentLogos[method]} />
          <p className="fw-medium">Pay {price} with {name}</p>
        </Row>
        <p className="text-secondary">
          In a real shop, {name} opens next and you approve the payment there. This demo skips that step. No real money is taken.
        </p>
      </Stack>
    </Card>
  );
}
