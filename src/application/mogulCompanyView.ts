import type { Content } from '@/content';
import {
  acquisitionIncomePerMinuteCents,
  companyIncomePerMinuteCents,
  companyPriceCents,
} from '@/domain/acquisitions';
import type { GameState } from '@/domain/gameState';
import type { MoneyCents } from '@/domain/money';

export type MogulCompany = {
  readonly name: string;
  readonly priceCents: MoneyCents;
  readonly incomePerMinuteCents: MoneyCents;
} & ({ readonly status: 'ahead' } | { readonly status: 'forSale' } | { readonly status: 'owned' });

export type TrophyCount = {
  readonly owned: number;
  readonly total: number;
  readonly incomePerMinuteCents: MoneyCents;
};

export function mogulCompany(
  state: GameState,
  target: {
    readonly mogulId: string;
    readonly fortuneCents: MoneyCents;
    readonly content: Content;
  },
): MogulCompany {
  const { mogulId, fortuneCents, content } = target;
  const rules = content.acquisitions;
  const name = content.moguls.find((mogul) => mogul.id === mogulId)?.company ?? mogulId;
  const bought = state.acquisitions.find((acquisition) => acquisition.mogulId === mogulId);
  const priceCents = bought?.priceCents ?? companyPriceCents(fortuneCents, rules);
  const company = {
    name,
    priceCents,
    incomePerMinuteCents: companyIncomePerMinuteCents(priceCents, rules),
  };
  if (bought !== undefined) return { ...company, status: 'owned' };
  return state.peakNetWorthCents >= fortuneCents
    ? { ...company, status: 'forSale' }
    : { ...company, status: 'ahead' };
}

export function trophyCount(state: GameState, content: Content): TrophyCount {
  return {
    owned: state.acquisitions.length,
    total: content.moguls.length,
    incomePerMinuteCents: acquisitionIncomePerMinuteCents(state.acquisitions, content.acquisitions),
  };
}
