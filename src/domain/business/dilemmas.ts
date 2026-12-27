import type { GameState } from '@/domain/gameState';
import { hashKey } from '@/domain/marketRandom';
import { moneyCents, type MoneyCents } from '@/domain/money';

import { profitPerDayCents } from './core';
import type { BusinessPricing } from './definition';
import type { Dilemma, DilemmaChoice, DilemmaEffect, DilemmaRules } from './dilemmaRules';
import type { OwnedBusiness } from './owned';

const PERCENT = 100n;
const LEAST_DAY_PRICE_DIVISOR = 20n;

export type DilemmaClock = { readonly rules: DilemmaRules; readonly dayMs: number };

export type OpenDilemma = {
  readonly dilemma: Dilemma;
  readonly period: number;
  readonly endsAtMs: number;
};

function dilemmaPeriod(state: GameState, clock: DilemmaClock): number {
  return Math.floor(state.clock.simulationMs / (clock.dayMs * clock.rules.periodDays));
}

function askedBusiness(state: GameState, asking: { period: number; rules: DilemmaRules }) {
  const { period, rules } = asking;
  const firstDay = period * rules.periodDays;
  const rank = (owned: OwnedBusiness) =>
    hashKey(`${state.market.seed}:${period}:dilemma:${owned.definitionId}`);
  return state.businesses
    .filter(
      (owned) =>
        owned.status === 'open' &&
        owned.purchasedDay < firstDay &&
        rules.list.some((dilemma) => dilemma.businessId === owned.definitionId),
    )
    .reduce<OwnedBusiness | undefined>(
      (first, owned) => (first === undefined || rank(owned) < rank(first) ? owned : first),
      undefined,
    );
}

export function dilemmaAt(state: GameState, clock: DilemmaClock): OpenDilemma | undefined {
  const { rules, dayMs } = clock;
  const period = dilemmaPeriod(state, clock);
  const asked = askedBusiness(state, { period, rules });
  if (asked === undefined) return undefined;
  const own = rules.list.filter((dilemma) => dilemma.businessId === asked.definitionId);
  const turn = hashKey(`${state.market.seed}:dilemma:${asked.definitionId}`) + period;
  const dilemma = own[turn % own.length];
  if (dilemma === undefined) return undefined;
  return { dilemma, period, endsAtMs: (period + 1) * rules.periodDays * dayMs };
}

export function dayWorthCents(owned: OwnedBusiness, pricing: BusinessPricing): bigint {
  const profit = profitPerDayCents(owned, pricing);
  const least = pricing.definition.price / LEAST_DAY_PRICE_DIVISOR;
  return profit > least ? profit : least;
}

export function treasuryChangeCents(effect: DilemmaEffect, dayWorth: bigint): MoneyCents {
  return moneyCents((dayWorth * BigInt(effect.treasuryDayPercent)) / PERCENT);
}

function effectsOf(choice: DilemmaChoice): readonly DilemmaEffect[] {
  return choice.kind === 'sure' ? [choice.ending.effect] : [choice.won.effect, choice.lost.effect];
}

export function choiceCostCents(choice: DilemmaChoice, dayWorth: bigint): MoneyCents {
  const costs = effectsOf(choice).map((effect) => 0n - treasuryChangeCents(effect, dayWorth));
  return moneyCents(costs.reduce((most, cost) => (cost > most ? cost : most), 0n));
}
