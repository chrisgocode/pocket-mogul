import type { Content } from '@/content';
import { comebackCashCents } from '@/domain/comeback';
import type { GameState } from '@/domain/gameState';
import { formatMoneyCompact, type MoneyCents } from '@/domain/money';
import { netWorthBreakdown } from '@/domain/progression';

import { durationText } from './clockText';
import { progressRules } from './economy';
import type { GameSnapshot } from './game';
import { selectRank } from './rankView';
import { selectRichList } from './richListView';

const DAY_MS = 86_400_000;

export type RecapLine = { readonly label: string; readonly value: string };

export type ComebackView = {
  readonly daysAway: number;
  readonly cashCents: MoneyCents;
  readonly boostPercent: number;
  readonly boostLabel: string;
  readonly recap: readonly RecapLine[];
};

function recapOf(state: GameState, content: Content): RecapLine[] {
  const { netWorthCents } = netWorthBreakdown(state, progressRules(content));
  const rank = selectRank(state, content);
  const richList = selectRichList(state, content);
  const owned = [
    { label: 'Businesses', count: state.businesses.length },
    { label: 'Properties', count: state.properties.length },
    { label: 'Collection pieces', count: state.collectibles.length },
  ].filter(({ count }) => count > 0);
  return [
    { label: 'Net worth', value: formatMoneyCompact(netWorthCents) },
    ...(rank === undefined ? [] : [{ label: 'Rank', value: rank.title }]),
    ...(richList.status === 'hidden'
      ? []
      : [{ label: 'Rich List', value: `${richList.place} of ${richList.size}` }]),
    ...owned.map(({ label, count }) => ({ label, value: String(count) })),
  ];
}

export function selectComeback(state: GameState, content: Content): ComebackView | undefined {
  const { gift } = state.comeback;
  if (gift.status === 'none') return undefined;
  const { comeback: rules } = content;
  return {
    daysAway: Math.floor(gift.awayMs / DAY_MS),
    cashCents: comebackCashCents(state, { awayMs: gift.awayMs, rules }),
    boostPercent: rules.boostPercent,
    boostLabel: durationText(rules.boostMs),
    recap: recapOf(state, content),
  };
}

export type ComebackBoostView =
  | { readonly status: 'none' }
  | { readonly status: 'active'; readonly percent: number; readonly leftLabel: string };

export function selectComebackBoost({ state, unsavedElapsedMs }: GameSnapshot): ComebackBoostView {
  const { boost } = state.comeback;
  if (boost.status === 'none') return boost;
  const leftMs = boost.endsAtMs - state.clock.simulationMs - unsavedElapsedMs;
  if (leftMs <= 0) return { status: 'none' };
  return { status: 'active', percent: boost.percent, leftLabel: durationText(leftMs) };
}
