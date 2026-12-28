import type { CommandResult } from './commands';
import type { Comeback, ComebackRules, ComebackTier } from './comebackRules';
import { withCurrentClimate, type DownturnEconomy } from './downturns';
import type { GameState } from './gameState';
import { moneyCents, type MoneyCents } from './money';
import { shareOfPeak } from './peakShare';

const DAY_MS = 86_400_000;

export const comebackAfterMs = ({ awayDays }: ComebackTier) => awayDays * DAY_MS;

function tierFor(awayMs: number, rules: ComebackRules): ComebackTier | undefined {
  return rules.tiers.reduce<ComebackTier | undefined>(
    (best, tier) => (awayMs >= comebackAfterMs(tier) ? tier : best),
    undefined,
  );
}

export function comebackCashCents(
  state: GameState,
  gift: { readonly awayMs: number; readonly rules: ComebackRules },
): MoneyCents {
  const tier = tierFor(gift.awayMs, gift.rules);
  if (tier === undefined) return moneyCents(0);
  return shareOfPeak(state, { bps: tier.cashBps, minCents: tier.minCashCents });
}

function afterUnpaidTime({ boost }: Comeback, unpaidMs: number): Comeback['boost'] {
  if (boost.status === 'none') return boost;
  return { ...boost, endsAtMs: Math.max(0, boost.endsAtMs - unpaidMs) };
}

export function withComeback(
  state: GameState,
  absence: { readonly awayMs: number; readonly creditedMs: number; readonly rules: ComebackRules },
): GameState {
  const { awayMs, creditedMs, rules } = absence;
  const { gift } = state.comeback;
  const waitedMs = gift.status === 'waiting' ? gift.awayMs : 0;
  return {
    ...state,
    comeback: {
      gift:
        tierFor(awayMs, rules) === undefined
          ? gift
          : { status: 'waiting', awayMs: Math.max(awayMs, waitedMs) },
      boost: afterUnpaidTime(state.comeback, awayMs - creditedMs),
    },
  };
}

export function applyClaimComeback(
  state: GameState,
  claim: { readonly rules: ComebackRules; readonly economy: DownturnEconomy | undefined },
): CommandResult {
  const { gift } = state.comeback;
  const { rules, economy } = claim;
  if (gift.status === 'none') return { ok: false, error: 'COMEBACK_NOT_WAITING' };
  const cashChangeCents = comebackCashCents(state, { awayMs: gift.awayMs, rules });
  const claimed: GameState = {
    ...state,
    cashCents: moneyCents(state.cashCents + cashChangeCents),
    comeback: {
      gift: { status: 'none' },
      boost: {
        status: 'active',
        percent: rules.boostPercent,
        endsAtMs: state.clock.simulationMs + rules.boostMs,
      },
    },
  };
  return {
    ok: true,
    cashChangeCents,
    state: economy === undefined ? claimed : withCurrentClimate(claimed, economy),
  };
}
