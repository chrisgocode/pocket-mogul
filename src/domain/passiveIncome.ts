import type { MarketHistory } from './marketHistory';
import {
  acquisitionIncomePerMinuteCents,
  settleAcquisitions,
  type AcquisitionRules,
  type CompanyEarning,
} from './acquisitions';
import { boardSalaries, type BoardRules } from './boardSeats';
import { accumulatedPayouts } from './business/listingPayout';
import { cashPerMinuteCents } from './business/core';
import { findBusiness, type BusinessEconomy } from './business/definition';
import type { StruckIncident } from './business/risks';
import {
  settleBusinesses,
  type BusinessClosure,
  type BusinessAccounting,
} from './business/treasury';
import { advanceDividends, type DividendRates } from './dividends';
import type { GameState, IncomeBySource, IncomeState } from './gameState';
import { moneyCents, type MoneyCents } from './money';
import { findProperty, type PropertyEconomy } from './properties';
import { quotePropertyIncome } from './propertyQuotes';

const MS_PER_MINUTE = 60_000n;

export type PassiveEconomy = {
  readonly businesses: BusinessEconomy;
  readonly properties: PropertyEconomy;
  readonly dividendRates: DividendRates;
  readonly acquisitions: AcquisitionRules;
  readonly board: BoardRules;
};

type Stream = { readonly id: string; readonly ratePerMinuteCents: MoneyCents };

type Remainders = Readonly<Record<string, number>>;

function businessStreams(state: GameState, economy: BusinessEconomy): Stream[] {
  return state.businesses.flatMap((owned) => {
    const definition = findBusiness(economy.catalog, owned.definitionId);
    if (definition === undefined) return [];
    const ratePerMinuteCents = cashPerMinuteCents(owned, { definition, rules: economy.rules });
    return [{ id: owned.definitionId, ratePerMinuteCents }];
  });
}

function rentStreams(state: GameState, economy: PropertyEconomy): Stream[] {
  return state.properties.flatMap((owned) => {
    const definition = findProperty(economy.catalog, owned.definitionId);
    if (definition === undefined || !owned.rented) return [];
    const income = quotePropertyIncome(owned, { definition, rules: economy.rules });
    return [{ id: owned.definitionId, ratePerMinuteCents: income.netPerMinuteCents }];
  });
}

function totalRate(streams: readonly Stream[]): MoneyCents {
  return moneyCents(
    streams.reduce<bigint>((total, stream) => total + stream.ratePerMinuteCents, 0n),
  );
}

export function businessIncomePerMinuteCents(
  state: GameState,
  economy: PassiveEconomy,
): MoneyCents {
  return moneyCents(
    totalRate(businessStreams(state, economy.businesses)) +
      acquisitionIncomePerMinuteCents(state.acquisitions, economy.acquisitions) +
      totalRate(boardSalaries(state.positions, economy.board)),
  );
}

export function rentIncomePerMinuteCents(state: GameState, economy: PassiveEconomy): MoneyCents {
  return totalRate(rentStreams(state, economy.properties));
}

export function passiveIncomePerMinuteCents(state: GameState, economy: PassiveEconomy): MoneyCents {
  return moneyCents(
    businessIncomePerMinuteCents(state, economy) + rentIncomePerMinuteCents(state, economy),
  );
}

export function totalIncome(earnings: IncomeBySource): MoneyCents {
  return moneyCents(earnings.businesses + earnings.rent + earnings.dividends);
}

type Accrual = { earnedCents: bigint; remainders: Record<string, number> };

function accrue(streams: readonly Stream[], period: { elapsedMs: number; remainders: Remainders }) {
  return streams.reduce<Accrual>(
    (accrual, stream) => {
      const numerator =
        stream.ratePerMinuteCents * BigInt(period.elapsedMs) +
        BigInt(period.remainders[stream.id] ?? 0);
      return {
        earnedCents: accrual.earnedCents + numerator / MS_PER_MINUTE,
        remainders: { ...accrual.remainders, [stream.id]: Number(numerator % MS_PER_MINUTE) },
      };
    },
    { earnedCents: 0n, remainders: { ...period.remainders } },
  );
}

type Accrued = {
  readonly acquisitions: GameState['acquisitions'];
  readonly boardRemainders: GameState['boardRemainders'];
  readonly salariesCents: MoneyCents;
  readonly companyEarnings: readonly CompanyEarning[];
  readonly accounting: readonly BusinessAccounting[];
  readonly shareholderPayouts: GameState['shareholderPayouts'];
  readonly earnings: IncomeBySource;
  readonly income: IncomeState;
  readonly businesses: GameState['businesses'];
  readonly closures: readonly BusinessClosure[];
  readonly incidents: readonly StruckIncident[];
  readonly dividendAccruals: GameState['dividendAccruals'];
};

type Advance = { elapsedMs: number; economy: PassiveEconomy };

function settledSources(state: GameState, { elapsedMs, economy }: Advance) {
  const fromMs = state.clock.simulationMs;
  return {
    business: settleBusinesses(state.businesses, {
      fromMs,
      elapsedMs,
      economy: economy.businesses,
      seed: state.market.seed,
    }),
    rent: accrue(rentStreams(state, economy.properties), {
      elapsedMs,
      remainders: state.income.rentRemainders,
    }),
    companies: settleAcquisitions(state.acquisitions, {
      elapsedMs,
      rules: economy.acquisitions,
    }),
    salaries: accrue(boardSalaries(state.positions, economy.board), {
      elapsedMs,
      remainders: state.boardRemainders,
    }),
    dividends: advanceDividends(
      { accruals: state.dividendAccruals, positions: state.positions },
      { fromMs, toMs: fromMs + elapsedMs, rates: economy.dividendRates },
    ),
  };
}

function accruedIncome(state: GameState, advance: Advance): Accrued {
  const { income } = state;
  const { business, rent, companies, salaries, dividends } = settledSources(state, advance);
  const businessesCents = moneyCents(
    business.toCashCents + companies.earnedCents + salaries.earnedCents,
  );
  return {
    acquisitions: companies.acquisitions,
    boardRemainders: salaries.remainders,
    salariesCents: moneyCents(salaries.earnedCents),
    companyEarnings: companies.earnings,
    accounting: business.accounting,
    shareholderPayouts: accumulatedPayouts(state.shareholderPayouts, business.outsidePayouts),
    earnings: {
      businesses: businessesCents,
      rent: moneyCents(rent.earnedCents),
      dividends: dividends.paidCents,
    },
    income: {
      businessEarningsCents: moneyCents(income.businessEarningsCents + businessesCents),
      rentRemainders: rent.remainders,
      rentEarningsCents: moneyCents(income.rentEarningsCents + rent.earnedCents),
      dividendEarningsCents: moneyCents(income.dividendEarningsCents + dividends.paidCents),
    },
    businesses: business.businesses,
    closures: business.closures,
    incidents: business.incidents,
    dividendAccruals: dividends.accruals,
  };
}

export type AdvancedTime = {
  readonly history?: MarketHistory;
  readonly accounting: readonly BusinessAccounting[];
  readonly companyEarnings: readonly CompanyEarning[];
  readonly salariesCents: MoneyCents;
  readonly state: GameState;
  readonly earnedCents: MoneyCents;
  readonly earnings: IncomeBySource;
  readonly closures: readonly BusinessClosure[];
  readonly incidents: readonly StruckIncident[];
};

export function advanceTime(
  state: GameState,
  advance: { elapsedMs: number; wallMs: number; economy: PassiveEconomy },
): AdvancedTime {
  const { companyEarnings, salariesCents, accounting, earnings, closures, incidents, ...changes } =
    accruedIncome(state, advance);
  const earnedCents = totalIncome(earnings);
  return {
    accounting,
    companyEarnings,
    salariesCents,
    earnedCents,
    earnings,
    closures,
    incidents,
    state: {
      ...state,
      ...changes,
      cashCents: moneyCents(state.cashCents + earnedCents),
      clock: {
        simulationMs: state.clock.simulationMs + advance.elapsedMs,
        lastWallCheckpointMs: advance.wallMs,
      },
    },
  };
}
