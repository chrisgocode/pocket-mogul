import { NO_AFTERMATH } from './dilemmaRules';
import type { OwnedBusiness } from './owned';

const BASIS_POINTS = 10_000n;

export function withAftermathProfit(business: OwnedBusiness, profitCents: bigint): bigint {
  const { aftermath } = business;
  if (aftermath.status === 'none' || profitCents <= 0n) return profitCents;
  return (profitCents * BigInt(aftermath.profitBps)) / BASIS_POINTS;
}

export function withoutEndedAftermath(business: OwnedBusiness, day: number): OwnedBusiness {
  const { aftermath } = business;
  if (aftermath.status === 'none' || aftermath.endsDay > day) return business;
  return { ...business, aftermath: NO_AFTERMATH };
}
