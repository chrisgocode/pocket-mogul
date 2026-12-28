import type { CommandResult } from './commands';
import { collectionDayOf, type CollectionRules } from './collection/rules';
import type { GameState } from './gameState';
import type { CalendarReward, CalendarRules } from './loginCalendarRules';
import { moneyCents, type MoneyCents } from './money';
import { shareOfPeak } from './peakShare';

export type DuePiece = { readonly kind: 'piece'; readonly pieceId: string };
export type DueCash = { readonly kind: 'cash'; readonly cents: MoneyCents };
export type DueReward = DuePiece | DueCash;

export function isCalendarDayWaiting(state: GameState): boolean {
  return state.loginCalendar.lastClaimDayKey !== state.adRewards.dayKey;
}

export function calendarRewardDue(
  state: GameState,
  day: { readonly reward: CalendarReward; readonly rules: CalendarRules },
): DueReward {
  const { reward, rules } = day;
  const held =
    reward.kind === 'piece' && state.collectibles.some(({ pieceId }) => pieceId === reward.pieceId);
  if (reward.kind === 'piece' && !held) return reward;
  const bps = reward.kind === 'cash' ? reward.bps : rules.heldPieceBps;
  return { kind: 'cash', cents: shareOfPeak(state, { bps, minCents: rules.minCashCents }) };
}

export function nextCalendarReward(state: GameState, rules: CalendarRules): DueReward | undefined {
  const reward = rules.days[state.loginCalendar.claims % rules.days.length];
  return reward === undefined ? undefined : calendarRewardDue(state, { reward, rules });
}

function given(state: GameState, due: DueReward, collection: CollectionRules): GameState {
  if (due.kind === 'cash') return { ...state, cashCents: moneyCents(state.cashCents + due.cents) };
  const { day } = collectionDayOf(state, collection);
  const piece = { pieceId: due.pieceId, acquiredDay: day, paidCents: moneyCents(0) };
  return { ...state, collectibles: [...state.collectibles, piece] };
}

export function applyClaimCalendarDay(
  state: GameState,
  claim: { readonly rules: CalendarRules; readonly collection: CollectionRules },
): CommandResult {
  const due = nextCalendarReward(state, claim.rules);
  if (due === undefined || !isCalendarDayWaiting(state))
    return { ok: false, error: 'CALENDAR_DAY_CLAIMED' };
  const loginCalendar = {
    claims: state.loginCalendar.claims + 1,
    lastClaimDayKey: state.adRewards.dayKey,
  };
  return {
    ok: true,
    cashChangeCents: due.kind === 'cash' ? due.cents : moneyCents(0),
    state: { ...given(state, due, claim.collection), loginCalendar },
  };
}
