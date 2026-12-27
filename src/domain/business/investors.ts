import { hashKey } from '@/domain/marketRandom';
import { moneyCents, type MoneyCents } from '@/domain/money';

import { profitPerDayCents } from './core';
import type { BusinessPricing } from './definition';
import { INVESTOR_STAGE, type Investor, type InvestorRules } from './investorRules';
import type { OwnedBusiness } from './owned';

const PERCENT = 100n;

export type InvestorOffer = {
  readonly investor: Investor;
  readonly amountCents: MoneyCents;
};

function shareWorthCents(
  owned: OwnedBusiness,
  stake: { readonly pricing: BusinessPricing; readonly sharePercent: number },
): bigint {
  const { rules } = stake.pricing;
  const worth = profitPerDayCents(owned, stake.pricing) * BigInt(rules.sectorMultipleDays);
  return (worth * BigInt(stake.sharePercent)) / PERCENT;
}

export function investorOffer(
  owned: OwnedBusiness,
  asking: {
    readonly pricing: BusinessPricing;
    readonly rules: InvestorRules;
    readonly seed: string;
  },
): InvestorOffer | undefined {
  const { pricing, rules, seed } = asking;
  const interested =
    owned.stage >= INVESTOR_STAGE &&
    owned.status === 'open' &&
    owned.listing.status === 'private' &&
    owned.investor.status === 'none';
  if (!interested) return undefined;
  const investor =
    rules.list[hashKey(`${seed}:investor:${owned.definitionId}`) % rules.list.length];
  if (investor === undefined) return undefined;
  const { sharePercent, pricePercent } = investor;
  const worth = shareWorthCents(owned, { pricing, sharePercent });
  const amountCents = moneyCents((worth * BigInt(pricePercent)) / PERCENT);
  return amountCents > 0n ? { investor, amountCents } : undefined;
}

export function buyBackCents(
  owned: OwnedBusiness,
  asking: { readonly pricing: BusinessPricing; readonly rules: InvestorRules },
): MoneyCents | undefined {
  const { investor } = owned;
  if (investor.status !== 'partner') return undefined;
  const { sharePercent, investedCents } = investor;
  const least = (investedCents * BigInt(asking.rules.buyBackPercent)) / PERCENT;
  const worth = shareWorthCents(owned, { pricing: asking.pricing, sharePercent });
  return moneyCents(worth > least ? worth : least);
}

export function investorTreasuryCents(owned: OwnedBusiness): MoneyCents {
  return owned.investor.status === 'partner'
    ? moneyCents((owned.treasuryCents * BigInt(owned.investor.sharePercent)) / PERCENT)
    : moneyCents(0);
}
