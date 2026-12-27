import { moneyCents, type MoneyCents } from '@/domain/money';

import { profitPerDayCents } from './core';
import type { BusinessPricing } from './definition';
import type { OwnedBusiness } from './owned';
import type { SpecializationRules } from './specializationRules';

const PERCENT = 100n;

export function specializationCostCents(
  owned: OwnedBusiness,
  { pricing, rules }: { readonly pricing: BusinessPricing; readonly rules: SpecializationRules },
): MoneyCents {
  if (owned.specialization === 'none') return moneyCents(0);
  const least = (pricing.definition.price * BigInt(rules.minCostPercent)) / PERCENT;
  const days = profitPerDayCents(owned, pricing) * BigInt(rules.changeCostDays);
  return moneyCents(days > least ? days : least);
}
