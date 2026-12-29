import type { GameState } from './gameState';
import { moneyCents, type MoneyCents } from './money';

const BPS = 10_000n;

export function shareOfPeak(
  state: Pick<GameState, 'peakNetWorthCents'>,
  share: { readonly bps: number; readonly minCents: MoneyCents },
): MoneyCents {
  const scaled = (state.peakNetWorthCents * BigInt(share.bps)) / BPS;
  return moneyCents(scaled > share.minCents ? scaled : share.minCents);
}
