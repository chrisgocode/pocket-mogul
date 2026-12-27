import type { TaxAbsence } from '@/domain/tax/types';
import type { Content } from '@/content';
import type { GameState, IncomeBySource } from '@/domain/gameState';
import { moneyCents, type MoneyCents } from '@/domain/money';
import { totalIncome } from '@/domain/passiveIncome';

import { durationText } from './clockText';
import { returnStories, type ReturnStory } from './returnStories';

const MS_PER_HOUR = 3_600_000n;

const INCOME_SOURCES: readonly { source: keyof IncomeBySource; label: string }[] = [
  { source: 'businesses', label: 'Businesses' },
  { source: 'rent', label: 'Rent' },
  { source: 'dividends', label: 'Dividends' },
];

export type EarningsLine = { readonly label: string; readonly cents: MoneyCents };

export type ReturnSummaryView = {
  readonly taxes: TaxAbsence | undefined;
  readonly awayLabel: string;
  readonly creditedLabel: string;
  readonly capReached: boolean;
  readonly hourlyCents: MoneyCents;
  readonly earnings: readonly EarningsLine[];
  readonly totalCents: MoneyCents;
  readonly adBonusCents: MoneyCents | undefined;
  readonly stories: readonly ReturnStory[];
};

function earningsLines(earnings: IncomeBySource): EarningsLine[] {
  return INCOME_SOURCES.map(({ source, label }) => ({ label, cents: earnings[source] })).filter(
    (line) => line.cents > 0n,
  );
}

function hourlyCents(totalCents: MoneyCents, creditedMs: number): MoneyCents {
  if (creditedMs <= 0) return moneyCents(0n);
  return moneyCents((totalCents * MS_PER_HOUR) / BigInt(Math.trunc(creditedMs)));
}

function adBonusCents(state: GameState): MoneyCents | undefined {
  const { offlineDouble } = state.adRewards;
  return offlineDouble.status === 'none' ? undefined : totalIncome(offlineDouble.bonus);
}

export function selectReturnSummary(
  state: GameState,
  content: Content,
): ReturnSummaryView | undefined {
  if (state.returnSummary.status === 'none') return undefined;
  const { summary } = state.returnSummary;
  const totalCents = totalIncome(summary.earnings);
  return {
    taxes:
      state.tax.status !== 'notStarted' && state.tax.absence.status === 'pending'
        ? state.tax.absence.summary
        : undefined,
    awayLabel: durationText(summary.awayMs),
    creditedLabel: durationText(summary.creditedMs),
    capReached: summary.awayMs > summary.creditedMs,
    hourlyCents: hourlyCents(totalCents, summary.creditedMs),
    earnings: earningsLines(summary.earnings),
    totalCents,
    adBonusCents: adBonusCents(state),
    stories: returnStories(content, { summary, state }),
  };
}
