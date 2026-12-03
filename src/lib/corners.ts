/** $20 fills one corner, $50 two, $100 all four, and anything between is proportional. */
export function cornersFor(amount: number): number {
  if (amount <= 20) return Math.max(0, amount / 20);
  if (amount <= 50) return 1 + (amount - 20) / 30;
  return Math.min(4, 2 + (amount - 50) / 25);
}
