"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Loader } from "@kit/loader/loader.tsx";
import { useAtap } from "@/state/provider.tsx";
import "@kit/shared/fade.css";
import "./payment-veil.css";

/**
 * While a payment is on its way, the page gets soft and a glow rises over it. Then the policy comes out sharp.
 * It stands beside the page and not in it, because it goes on from /payment to /confirmation. It only follows the state
 * and never makes anyone wait. Rules: docs/design-language/motion/rules.md#payment
 */
export function PaymentVeil() {
  const { state, isPaymentWorking } = useAtap();
  const onPayment = usePathname() === "/payment";
  const isPaid = state.purchase !== null;
  const [phase, setPhase] = useState<"rest" | "on" | "leaves">("rest");

  if (onPayment && isPaymentWorking) {
    if (phase !== "on") setPhase("on");
  } else if (phase === "on" && !(onPayment && isPaid)) {
    // Paid, but still on /payment: the policy comes in a moment.
    setPhase("leaves");
  }

  return (
    // The main button already says it to screen readers.
    <div
      className="payment-veil no-print"
      data-phase={phase}
      data-paid={isPaid || undefined}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && phase === "leaves") setPhase("rest");
      }}
    >
      {phase !== "rest" && (
        <div className="payment-veil-view">
          <div className="payment-glow">
            <span />
            <span />
            <span />
          </div>
          <Loader className="payment-veil-words" label="Processing your payment" />
        </div>
      )}
    </div>
  );
}
