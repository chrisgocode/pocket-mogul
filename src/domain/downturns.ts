import { profitPerDayCents } from './business/core';
import { businessDayOf, findBusiness, type BusinessEconomy } from './business/definition';
import { TOTAL_SHARES } from './business/listingState';
import { NORMAL_CLIMATE_BPS, type OwnedBusiness } from './business/owned';
import type { Specialization, SpecializationRules } from './business/specializationRules';
import { ownerShares } from './business/ownerShares';
import { comebackBoostPercent, NO_COMEBACK_BOOST } from './comebackRules';
import type { CommandResult } from './commands';
import {
  NO_DOWNTURN,
  type Downturn,
  type DownturnAnswer,
  type DownturnRules,
  type Slump,
} from './downturnRules';
import type { GameState } from './gameState';
import { drawInt } from './marketRandom';
import { moneyCents, type MoneyCents } from './money';

const BPS_PER_PERCENT = 100;

export type DownturnEconomy = {
  readonly rules: DownturnRules;
  readonly specializations?: SpecializationRules | undefined;
  readonly businesses: BusinessEconomy;
};

export function slumpStarting(
  day: number,
  schedule: { readonly seed: string; readonly rules: DownturnRules },
): { readonly startDay: number; readonly endsDay: number } | undefined {
  const { seed, rules } = schedule;
  const cycle = Math.floor(day / rules.cycleDays);
  if (cycle < 1) return undefined;
  const drawn = (stream: string, range: DownturnRules['startDays']) =>
    drawInt({ seed, tick: cycle, scope: 'downturn', stream }, range);
  const startDay = cycle * rules.cycleDays + drawn('start', rules.startDays);
  return startDay === day
    ? { startDay, endsDay: startDay + drawn('length', rules.lengthDays) }
    : undefined;
}

function ownDailyProfit(owned: OwnedBusiness, economy: BusinessEconomy): bigint {
  const definition = findBusiness(economy.catalog, owned.definitionId);
  if (definition === undefined || owned.status === 'closed') return 0n;
  const profit = profitPerDayCents(owned, { definition, rules: economy.rules });
  return profit > 0n ? (profit * ownerShares(owned)) / TOTAL_SHARES : 0n;
}

function investCents(state: GameState, { rules, businesses }: DownturnEconomy): MoneyCents {
  const daily = state.businesses.reduce(
    (total, owned) => total + ownDailyProfit(owned, businesses),
    0n,
  );
  return moneyCents(daily * BigInt(rules.invest.costDays));
}

export function downturnPercent(downturn: Downturn, rules: DownturnRules): number {
  if (downturn.status === 'calm') return 0;
  if (downturn.status === 'recovery')
    return downturn.answer === 'invest'
      ? rules.invest.recoveryPercent
      : rules.cutCosts.recoveryPercent;
  return downturn.answer === 'cut_costs' ? rules.cutCosts.slumpPercent : rules.slumpPercent;
}

function begun(state: GameState, economy: DownturnEconomy, day: number): Downturn {
  const starting = slumpStarting(day, { seed: state.market.seed, rules: economy.rules });
  if (starting === undefined) return state.downturn;
  const cost = investCents(state, economy);
  if (cost === 0n) return state.downturn;
  return { status: 'slump', ...starting, investCents: cost, answer: 'none', recoveryDays: 0 };
}

function afterSlump(slump: Slump): Downturn {
  const { answer, endsDay, recoveryDays } = slump;
  if (answer === 'none' || answer === 'ride_out') return { status: 'calm', endedDay: endsDay };
  return { status: 'recovery', answer, endsDay: endsDay + recoveryDays };
}

function downturnOn(state: GameState, economy: DownturnEconomy, day: number): Downturn {
  const { downturn } = state;
  if (downturn.status === 'calm') return begun(state, economy, day);
  if (day < downturn.endsDay) return downturn;
  return downturn.status === 'slump' ? afterSlump(downturn) : NO_DOWNTURN;
}

function pathPercent(path: Specialization, climate: Climate): number {
  const { specializations, rules } = climate.economy;
  if (path === 'none' || specializations === undefined) return 0;
  const { normalPercent, slumpPercent } = specializations.paths[path];
  return climate.downturn.status === 'slump' ? slumpPercent - rules.slumpPercent : normalPercent;
}

type Climate = {
  readonly downturn: Downturn;
  readonly economy: DownturnEconomy;
  readonly boostPercent?: number;
};

export function climateBpsFor(path: Specialization, climate: Climate): number {
  const percent =
    downturnPercent(climate.downturn, climate.economy.rules) + (climate.boostPercent ?? 0);
  return NORMAL_CLIMATE_BPS + (percent + pathPercent(path, climate)) * BPS_PER_PERCENT;
}

function inClimate(state: GameState, now: Omit<Climate, 'boostPercent'>): GameState {
  const climate = { ...now, boostPercent: comebackBoostPercent(state.comeback) };
  return {
    ...state,
    downturn: climate.downturn,
    businesses: state.businesses.map((owned) => ({
      ...owned,
      climateBps: climateBpsFor(owned.specialization, climate),
    })),
  };
}

export function withCurrentClimate(state: GameState, economy: DownturnEconomy): GameState {
  return inClimate(state, { downturn: state.downturn, economy });
}

function withoutEndedBoost(state: GameState): GameState {
  const { boost } = state.comeback;
  if (boost.status === 'none' || boost.endsAtMs > state.clock.simulationMs) return state;
  return { ...state, comeback: { ...state.comeback, boost: NO_COMEBACK_BOOST } };
}

export function withDownturnDay(state: GameState, economy: DownturnEconomy): GameState {
  const { dayMs } = economy.businesses.rules;
  if (state.clock.simulationMs % dayMs !== 0) return state;
  const downturn = downturnOn(state, economy, state.clock.simulationMs / dayMs);
  const calm = downturn === state.downturn && downturn.status === 'calm';
  if (calm && state.comeback.boost.status === 'none') return state;
  return inClimate(withoutEndedBoost(state), { downturn, economy });
}

function recoveryDaysAfter(
  answer: DownturnAnswer,
  step: { readonly daysLeft: number; readonly rules: DownturnRules },
): number {
  if (answer === 'invest') return step.rules.invest.recoveryDays;
  return answer === 'cut_costs' ? step.daysLeft : 0;
}

export function applyAnswerDownturn(
  state: GameState,
  order: { readonly answer: DownturnAnswer; readonly economy: DownturnEconomy | undefined },
): CommandResult {
  const { answer, economy } = order;
  const { downturn } = state;
  if (economy === undefined || downturn.status !== 'slump' || downturn.answer !== 'none')
    return { ok: false, error: 'DOWNTURN_SETTLED' };
  const cost = answer === 'invest' ? downturn.investCents : 0n;
  if (state.cashCents < cost) return { ok: false, error: 'INSUFFICIENT_CASH' };
  const today = businessDayOf(state.clock.simulationMs, economy.businesses.rules);
  const recoveryDays = recoveryDaysAfter(answer, {
    daysLeft: downturn.endsDay - today,
    rules: economy.rules,
  });
  return {
    ok: true,
    state: inClimate(
      { ...state, cashCents: moneyCents(state.cashCents - cost) },
      { downturn: { ...downturn, answer, recoveryDays }, economy },
    ),
    cashChangeCents: moneyCents(0n - cost),
  };
}
