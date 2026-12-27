import type { OwnedBusiness } from './owned';

const BASIS_POINTS = 10_000n;

export function withClimateProfit(business: OwnedBusiness, profitCents: bigint): bigint {
  if (profitCents <= 0n) return profitCents;
  return (profitCents * BigInt(business.climateBps)) / BASIS_POINTS;
}
