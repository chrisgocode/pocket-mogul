import type { MoneyCents } from './money';

export type CalendarReward =
  | { readonly kind: 'cash'; readonly bps: number }
  | { readonly kind: 'piece'; readonly pieceId: string };

export type CalendarRules = {
  readonly days: readonly CalendarReward[];
  readonly minCashCents: MoneyCents;
  readonly heldPieceBps: number;
};

export type LoginCalendar = { readonly claims: number; readonly lastClaimDayKey: string };

export const NO_CALENDAR_CLAIMS: LoginCalendar = { claims: 0, lastClaimDayKey: '' };

export type ClaimCalendarDay = { readonly type: 'ClaimCalendarDay' };
