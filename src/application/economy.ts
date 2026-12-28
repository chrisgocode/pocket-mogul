import type { GameState } from '@/domain/gameState';
import { listingInstruments } from '@/domain/business/listings';
import { getPastContent, businessDefinition, type Content, type Stock } from '@/content';
import type { BusinessEconomy } from '@/domain/business/definition';
import type { CollectionEconomy, CollectionRules } from '@/domain/collection/rules';
import type { DividendRates } from '@/domain/dividends';
import type { BoardRules } from '@/domain/boardSeats';
import { units, type QuantityMicrounits } from '@/domain/money';
import { quoteTrade } from '@/domain/tradeQuotes';
import type { DownturnEconomy } from '@/domain/downturns';
import type { MarketEconomy, MarketInstrument } from '@/domain/market';
import type { PassiveEconomy } from '@/domain/passiveIncome';
import type { AcquisitionEconomy } from '@/domain/acquisitions';
import type { AdRewardEconomy } from '@/domain/adRewards';
import type { BriefingRules } from '@/domain/briefing';
import type { CalendarRules } from '@/domain/loginCalendarRules';
import type { GoalRules } from '@/domain/goals';
import type { RichListRules } from '@/domain/richList';
import type { ProgressRules } from '@/domain/progression';
import type { PropertyEconomy } from '@/domain/properties';
import type { TradeEconomy } from '@/domain/trades';

const businessEconomies = new WeakMap<Content, BusinessEconomy>();

export function businessEconomy(content: Content): BusinessEconomy {
  const previous = businessEconomies.get(content);
  if (previous !== undefined) return previous;
  const rules = content.economy.businessRules;
  const economy = {
    listedSaleFeeBps: content.economy.market.stocks.feeBps,
    catalog: content.businesses.map((business) => businessDefinition(business, content)),
    rules,
  };
  businessEconomies.set(content, economy);
  return economy;
}

export function downturnEconomy(content: Content): DownturnEconomy | undefined {
  const rules = content.downturns;
  const { specializations } = content;
  return rules === undefined
    ? undefined
    : { rules, specializations, businesses: businessEconomy(content) };
}

function shareCount(content: Content, stockId: string): QuantityMicrounits | undefined {
  const count = content.boardSeats.sharesByStock[stockId];
  return count === undefined ? undefined : units(String(count));
}

export function boardRules(content: Content): BoardRules {
  return {
    seats: content.boardSeats.seats,
    companies: content.stocks.flatMap(({ id, initialPrice }) => {
      const shares = shareCount(content, id);
      if (shares === undefined) return [];
      const value = quoteTrade(
        { side: 'sell', quantity: shares },
        { price: initialPrice, feeBps: 0 },
      );
      return [{ id, shares, valueCents: value.notionalCents }];
    }),
  };
}

export function propertyEconomy(content: Content): PropertyEconomy {
  return { catalog: content.properties, rules: content.economy.propertyRules };
}

export function collectionEconomy(content: Content): CollectionEconomy {
  const { pieces, sets, ...rules } = content.collection;
  return { pieces, sets, rules: { ...rules, dayMs: content.economy.businessRules.dayMs } };
}

function dividendRates(content: Content): DividendRates {
  return Object.fromEntries(
    content.stocks.map((stock) => [stock.id, stock.dividendCentsPerSharePerHour]),
  );
}

export function passiveEconomy(content: Content): PassiveEconomy {
  return {
    businesses: businessEconomy(content),
    properties: propertyEconomy(content),
    dividendRates: dividendRates(content),
    acquisitions: content.acquisitions,
    board: boardRules(content),
  };
}

export function progressRules(content: Content): ProgressRules {
  return {
    tierUnlocks: content.economy.tierUnlocks,
    properties: propertyEconomy(content),
    collection: collectionEconomy(content),
    instruments: instruments(content),
  };
}

export function briefingRules(content: Content): BriefingRules {
  return { ...content.briefing, walletMaxLevel: content.economy.tap.maxLevel };
}

export function calendarEconomy(content: Content): {
  readonly rules: CalendarRules;
  readonly collection: CollectionRules;
} {
  return { rules: content.loginCalendar, collection: collectionEconomy(content).rules };
}

export function adRewardEconomy(content: Content): AdRewardEconomy {
  return {
    rules: content.adRewards,
    passive: passiveEconomy(content),
    collection: collectionEconomy(content),
  };
}

export function richListRules(content: Content): RichListRules {
  return { moguls: content.moguls, dayMs: content.economy.businessRules.dayMs };
}

export function acquisitionEconomy(content: Content): AcquisitionEconomy {
  return { richList: richListRules(content), rules: content.acquisitions };
}

export function goalRules(content: Content): GoalRules {
  return {
    goals: content.goals,
    instruments: instruments(content),
    collection: collectionEconomy(content),
  };
}

export type EconomyVersions = {
  readonly content: Content;
  readonly pastContent?: readonly Content[];
};

const bundled = (versions: EconomyVersions) => [
  versions.content,
  ...(versions.pastContent ?? getPastContent()),
];

export function contentAt(versions: EconomyVersions, economyVersion: number): Content {
  if (versions.content.economyVersion === economyVersion) return versions.content;
  return (
    bundled(versions).find((content) => content.economyVersion === economyVersion) ??
    versions.content
  );
}

export function supportsEconomy(versions: EconomyVersions) {
  return (economyVersion: number) =>
    versions.content.economyVersion === economyVersion ||
    bundled(versions).some((content) => content.economyVersion === economyVersion);
}

function stockShockBps(stock: Stock, content: Content): number {
  const { market } = content.economy;
  return stock.volatilityClass === 'penny'
    ? market.pennyAssetShockBps
    : market.stocks.assetShockBps;
}

function stockInstrument(stock: Stock, content: Content): MarketInstrument {
  const shares = shareCount(content, stock.id);
  return {
    id: stock.id,
    market: 'stocks',
    sector: stock.sector,
    initialPrice: stock.initialPrice,
    assetShockBps: stockShockBps(stock, content),
    ...(shares === undefined ? {} : { shares }),
  };
}

function instruments(content: Content, state?: GameState): MarketInstrument[] {
  const stocks = content.stocks.map((stock) => stockInstrument(stock, content));
  const coins = content.coins.map((coin) => ({
    id: coin.id,
    market: 'crypto' as const,
    sector: undefined,
    initialPrice: coin.initialPrice,
    assetShockBps: content.economy.market.crypto.assetShockBps,
  }));
  return [
    ...stocks,
    ...coins,
    ...(state === undefined ? [] : listingInstruments(state, businessEconomy(content))),
  ];
}

export function marketEconomy(content: Content, state?: GameState): MarketEconomy {
  return { instruments: instruments(content, state), rules: content.economy.market };
}

export function tradeEconomy(content: Content, state?: GameState): TradeEconomy {
  const { market } = content.economy;
  return {
    instruments: instruments(content, state),
    feeBps: { stocks: market.stocks.feeBps, crypto: market.crypto.feeBps },
    minTradeNotionalCents: market.minBuyNotional,
  };
}
