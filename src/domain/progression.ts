import { acquisitionValueCents } from './acquisitions';
import { taxLiabilityCents } from './tax/assessment';
import { carryingValueCents } from './business/core';
import { collectionValueCents } from './collection/appraisal';
import { collectionDayOf, type CollectionEconomy } from './collection/rules';
import { pendingDividendsCents } from './dividends';
import type { GameState } from './gameState';
import { moneyCents, type MoneyCents } from './money';
import { findProperty, type PropertyEconomy } from './properties';
import { quoteOf } from './market';
import type { MarketInstrument } from './marketRules';
import { estimatedValueCents } from './propertyQuotes';
import { markPosition } from './tradeQuotes';

export type TierThresholds = Readonly<Record<number, MoneyCents>>;

export type ProgressRules = {
  readonly tierUnlocks: TierThresholds;
  readonly properties: PropertyEconomy;
  readonly collection: CollectionEconomy;
  readonly instruments: readonly MarketInstrument[];
};

type AssetValuation = (state: GameState, rules: ProgressRules) => bigint;

const cash: AssetValuation = (state) => state.cashCents;

const businessCarryingValue: AssetValuation = (state) =>
  state.businesses.reduce<bigint>(
    (total, business) =>
      total + (business.listing.status === 'private' ? carryingValueCents(business) : 0n),
    acquisitionValueCents(state.acquisitions),
  );

const propertyEstimatedValue: AssetValuation = (state, rules) =>
  state.properties.reduce<bigint>((total, property) => {
    const definition = findProperty(rules.properties.catalog, property.definitionId);
    if (definition === undefined) return total;
    return total + estimatedValueCents(property, { definition, rules: rules.properties.rules });
  }, 0n);

const collectionAppraisedValue: AssetValuation = (state, rules) =>
  collectionValueCents(state.collectibles, {
    ...collectionDayOf(state, rules.collection.rules),
    economy: rules.collection,
  });

const positionMarkedValue: AssetValuation = (state, rules) =>
  state.positions.reduce<bigint>((total, position) => {
    const instrument =
      rules.instruments.find((listed) => listed.id === position.instrumentId) ??
      (state.market.quotes[position.instrumentId] === undefined
        ? undefined
        : { id: position.instrumentId, initialPrice: state.market.quotes[position.instrumentId]! });
    if (instrument === undefined) return total;
    return total + markPosition(position, quoteOf(state.market, instrument)).valueCents;
  }, 0n);

const pendingDividends: AssetValuation = (state) => pendingDividendsCents(state.dividendAccruals);

export type NetWorthBreakdown = {
  readonly cashCents: MoneyCents;
  readonly businessesCents: MoneyCents;
  readonly propertiesCents: MoneyCents;
  readonly collectionCents: MoneyCents;
  readonly positionsCents: MoneyCents;
  readonly pendingDividendsCents: MoneyCents;
  readonly netWorthCents: MoneyCents;
  readonly taxLiabilityCents: MoneyCents;
};

export function netWorthBreakdown(state: GameState, rules: ProgressRules): NetWorthBreakdown {
  const parts = {
    cashCents: moneyCents(cash(state, rules)),
    businessesCents: moneyCents(businessCarryingValue(state, rules)),
    propertiesCents: moneyCents(propertyEstimatedValue(state, rules)),
    collectionCents: moneyCents(collectionAppraisedValue(state, rules)),
    positionsCents: moneyCents(positionMarkedValue(state, rules)),
    pendingDividendsCents: moneyCents(pendingDividends(state, rules)),
  };
  const netWorthCents = moneyCents(
    Object.values(parts).reduce<bigint>((total, value) => total + value, 0n) -
      taxLiabilityCents(state.tax),
  );
  return { ...parts, netWorthCents, taxLiabilityCents: taxLiabilityCents(state.tax) };
}

function withPeakNetWorth(state: GameState, rules: ProgressRules): GameState {
  const { netWorthCents: netWorth } = netWorthBreakdown(state, rules);
  return netWorth > state.peakNetWorthCents ? { ...state, peakNetWorthCents: netWorth } : state;
}

function insertInOrder(tiers: readonly number[], tier: number): readonly number[] {
  const index = tiers.findIndex((existing) => existing > tier);
  return index === -1 ? [...tiers, tier] : [...tiers.slice(0, index), tier, ...tiers.slice(index)];
}

function withUnlockedTiers(state: GameState, thresholds: TierThresholds): GameState {
  const reached = Object.entries(thresholds)
    .filter(([, threshold]) => threshold <= state.peakNetWorthCents)
    .map(([tier]) => Number(tier))
    .filter((tier) => !state.unlockedTiers.includes(tier));
  if (reached.length === 0) return state;
  return {
    ...state,
    unlockedTiers: reached.reduce(insertInOrder, state.unlockedTiers),
  };
}

export function withProgress(state: GameState, rules: ProgressRules): GameState {
  return withUnlockedTiers(withPeakNetWorth(state, rules), rules.tierUnlocks);
}
