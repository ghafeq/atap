const whole = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

/** Writes an amount in pence as pounds. Pence show only when there are some: £82, but £82.50. */
export function pounds(pence: number): string {
  return (pence % 100 === 0 ? whole : exact).format(pence / 100);
}
