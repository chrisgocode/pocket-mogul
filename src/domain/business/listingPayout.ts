import { moneyCents } from '@/domain/money';
import type { ShareholderPayout } from './listingState';
import { TOTAL_SHARES } from './listingState';
import type { OwnedBusiness } from './owned';

const PERCENT = 100n;

export function splitListedPayout(business: OwnedBusiness, settled: bigint) {
  const { listing } = business;
  if (listing.status === 'private') return undefined;
  const payout = settled * BigInt(business.payoutPercent) + BigInt(business.payoutRemainder);
  const payoutCents = payout / PERCENT;
  const owned = payoutCents * listing.sharesHeld + BigInt(listing.payoutShareRemainder);
  const toCashCents = owned / TOTAL_SHARES;
  return {
    toCashCents,
    toOutsideCents: payoutCents - toCashCents,
    business: {
      ...business,
      treasuryCents: moneyCents(business.treasuryCents + settled - payoutCents),
      payoutRemainder: Number(payout % PERCENT),
      listing: { ...listing, payoutShareRemainder: Number(owned % TOTAL_SHARES) },
    },
  };
}

export function accumulatedPayouts(
  previous: readonly ShareholderPayout[],
  paid: readonly ShareholderPayout[],
): ShareholderPayout[] {
  const totals = new Map(previous.map((payout) => [payout.businessId, payout.paidCents]));
  for (const payout of paid)
    totals.set(
      payout.businessId,
      moneyCents((totals.get(payout.businessId) ?? 0n) + payout.paidCents),
    );
  return [...totals].map(([businessId, paidCents]) => ({ businessId, paidCents }));
}
