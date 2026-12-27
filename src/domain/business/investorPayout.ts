import { moneyCents } from '@/domain/money';

import type { OwnedBusiness } from './owned';

const PERCENT = 100n;

export function splitInvestorPayout(business: OwnedBusiness, settled: bigint) {
  const { investor } = business;
  if (investor.status !== 'partner') return undefined;
  const payout = settled * BigInt(business.payoutPercent) + BigInt(business.payoutRemainder);
  const payoutCents = payout / PERCENT;
  const theirs = payoutCents * BigInt(investor.sharePercent) + BigInt(investor.shareRemainder);
  const toInvestorCents = theirs / PERCENT;
  return {
    toCashCents: payoutCents - toInvestorCents,
    toOutsideCents: toInvestorCents,
    business: {
      ...business,
      treasuryCents: moneyCents(business.treasuryCents + settled - payoutCents),
      payoutRemainder: Number(payout % PERCENT),
      investor: {
        ...investor,
        receivedCents: moneyCents(investor.receivedCents + toInvestorCents),
        shareRemainder: Number(theirs % PERCENT),
      },
    },
  };
}

export function withInvestorPaid(business: OwnedBusiness, cents: bigint): OwnedBusiness {
  const { investor } = business;
  if (investor.status !== 'partner') return business;
  return {
    ...business,
    investor: { ...investor, receivedCents: moneyCents(investor.receivedCents + cents) },
  };
}
