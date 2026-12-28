import type { LoginCalendarView } from '@/application/loginCalendarView';
import { formatMoneyCompact } from '@/domain/money';

type Shown = Exclude<LoginCalendarView, { status: 'hidden' }>;

export function calendarRewardText({ reward }: Shown): string {
  return reward.kind === 'cash' ? formatMoneyCompact(reward.cents) : reward.name;
}

export function calendarNote(calendar: Shown): string {
  const { nextPiece, status, day } = calendar;
  const when = status === 'claimed' ? `Come back tomorrow for day ${day}. ` : '';
  const piece = nextPiece === undefined ? '' : `Day ${nextPiece.day} gives ${nextPiece.name}. `;
  return `${when}${piece}Missed days don't count against you.`;
}
