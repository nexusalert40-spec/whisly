/** Compare the sold item subtotal, excluding any tax added at checkout. */
export function stripeSubtotalMatches(
  amountSubtotal: number | null,
  currency: string | null | undefined,
  expectedAmount: number,
  expectedCurrency: string,
): boolean {
  return amountSubtotal === Math.round(expectedAmount * 100) && currency?.toUpperCase() === expectedCurrency;
}
