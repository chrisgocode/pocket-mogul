import type { BoardStake, SeatChange } from '@/application/boardSeatView';
import { formatMoneyExact } from '@/domain/money';

const BPS_PER_PERCENT = 100;

export const stakeText = ({ stakeBps }: BoardStake) => `${stakeBps / BPS_PER_PERCENT}%`;

export function seatChangeText({ after }: SeatChange): string {
  if (after === undefined) return 'None after this trade';
  return `${after.title} after this trade, ${formatMoneyExact(after.perHourCents)}/hr`;
}
