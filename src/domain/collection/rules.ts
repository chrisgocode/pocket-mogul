import type { MoneyCents } from '@/domain/money';

export const COLLECTIBLE_CATEGORIES = [
  'art',
  'cars',
  'watches',
  'yachts',
  'wine',
  'curiosities',
] as const;
export type CollectibleCategory = (typeof COLLECTIBLE_CATEGORIES)[number];

export const RARITIES = ['common', 'uncommon', 'rare'] as const;
export type Rarity = (typeof RARITIES)[number];

export const SWING_SHAPES = ['smooth', 'step'] as const;
export type SwingShape = (typeof SWING_SHAPES)[number];

export type AgePoint = { readonly days: number; readonly bps: number };

export type CategoryRules = {
  readonly id: CollectibleCategory;
  readonly swingBps: number;
  readonly swingDays: number;
  readonly swing: SwingShape;
  readonly ageCurve: readonly AgePoint[];
};

export type CollectibleDefinition = {
  readonly id: string;
  readonly category: CollectibleCategory;
  readonly tier: number;
  readonly rarity: Rarity;
  readonly price: MoneyCents;
};

export const PERK_KINDS = ['tap', 'resale'] as const;
export type PerkKind = (typeof PERK_KINDS)[number];

export const SET_ACCESS = ['open', 'pass', 'calendar'] as const;
export type SetAccess = (typeof SET_ACCESS)[number];

export type CollectionSet = {
  readonly id: string;
  readonly access: SetAccess;
  readonly pieceIds: readonly string[];
  readonly perk: { readonly kind: PerkKind; readonly percent: number };
};

export const COLLECTION_MEASURES = ['pieces', 'sets', 'categories'] as const;
export type CollectionMeasure = (typeof COLLECTION_MEASURES)[number];

export type CollectionRules = {
  readonly dayMs: number;
  readonly lotCount: number;
  readonly passLotCount: number;
  readonly lotDays: number;
  readonly perkCaps: Readonly<Record<PerkKind, number>>;
  readonly saleReturnPercent: number;
  readonly rarityWeights: Readonly<Record<Rarity, number>>;
  readonly categories: readonly CategoryRules[];
};

export type CollectionEconomy = {
  readonly pieces: readonly CollectibleDefinition[];
  readonly sets: readonly CollectionSet[];
  readonly rules: CollectionRules;
};

export type OwnedCollectible = {
  readonly pieceId: string;
  readonly acquiredDay: number;
  readonly paidCents: MoneyCents;
};

export type CollectionDay = { readonly seed: string; readonly day: number };

export function collectionDayOf(
  state: { readonly clock: { readonly simulationMs: number }; readonly market: { seed: string } },
  rules: CollectionRules,
): CollectionDay {
  return { seed: state.market.seed, day: Math.floor(state.clock.simulationMs / rules.dayMs) };
}
