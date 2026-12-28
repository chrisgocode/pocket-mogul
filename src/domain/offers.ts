import type { CommandResult } from './commands';
import type { GameState } from './gameState';
import { moneyCents } from './money';

export const OFFERS = [
  'night_manager',
  'tax_exemption',
  'collectors_pass',
  'starter_pack',
] as const;

export type OfferId = (typeof OFFERS)[number];

export type OfferProgress = {
  readonly longAbsence: 'none' | 'reached';
  readonly answered: readonly string[];
  readonly quietUntilMs: number;
};

export type AnswerOffer = { readonly type: 'AnswerOffer'; readonly offer: OfferId };

export const NO_OFFER_PROGRESS: OfferProgress = {
  longAbsence: 'none',
  answered: [],
  quietUntilMs: 0,
};

export function withLongAbsenceNoted(state: GameState): GameState {
  if (state.returnSummary.status === 'none') return state;
  const { awayMs, creditedMs } = state.returnSummary.summary;
  if (awayMs <= creditedMs) return state;
  return { ...state, offers: { ...state.offers, longAbsence: 'reached' } };
}

export function applyAnswerOffer(
  state: GameState,
  answer: { readonly offer: OfferId; readonly quietMs: number },
): CommandResult {
  const { answered } = state.offers;
  const cashChangeCents = moneyCents(0);
  if (answered.includes(answer.offer)) return { ok: true, state, cashChangeCents };
  const offers = {
    ...state.offers,
    answered: [...answered, answer.offer],
    quietUntilMs: state.clock.simulationMs + answer.quietMs,
  };
  return { ok: true, state: { ...state, offers }, cashChangeCents };
}
