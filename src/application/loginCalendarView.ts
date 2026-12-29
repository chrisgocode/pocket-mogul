import type { Content } from '@/content';
import type { GameState } from '@/domain/gameState';
import {
  calendarRewardDue,
  isCalendarDayWaiting,
  nextCalendarReward,
  type DueReward,
} from '@/domain/loginCalendar';

export type CalendarDayView = {
  readonly day: number;
  readonly status: 'claimed' | 'ready' | 'next' | 'later';
  readonly kind: DueReward['kind'];
};

export type CalendarRewardView =
  | Extract<DueReward, { kind: 'cash' }>
  | {
      readonly kind: 'piece';
      readonly pieceId: string;
      readonly name: string;
      readonly note: string;
      readonly categoryName: string;
    };

export type LoginCalendarView =
  | { readonly status: 'hidden' }
  | {
      readonly status: 'ready' | 'claimed';
      readonly day: number;
      readonly days: readonly CalendarDayView[];
      readonly reward: CalendarRewardView;
      readonly nextPiece: { readonly name: string; readonly day: number } | undefined;
    };

export function calendarDayOf(state: GameState, content: Content): number {
  return (state.loginCalendar.claims % content.loginCalendar.days.length) + 1;
}

function rewardView(due: DueReward, content: Content): CalendarRewardView {
  if (due.kind === 'cash') return due;
  const { pieces, categories } = content.collection;
  const piece = pieces.find(({ id }) => id === due.pieceId);
  const category = categories.find(({ id }) => id === piece?.category);
  return {
    kind: 'piece',
    pieceId: due.pieceId,
    name: piece?.name ?? due.pieceId,
    note: piece?.note ?? '',
    categoryName: category?.name ?? '',
  };
}

function dayStatus(
  day: number,
  now: { readonly day: number; readonly waiting: boolean },
): CalendarDayView['status'] {
  if (day < now.day) return 'claimed';
  if (day > now.day) return 'later';
  return now.waiting ? 'ready' : 'next';
}

function nextPieceFrom(day: number, state: GameState, content: Content) {
  const { days, ...rules } = content.loginCalendar;
  const upcoming = days.flatMap((reward, index) => {
    const due = calendarRewardDue(state, { reward, rules: { ...rules, days } });
    return due.kind === 'piece' && index + 1 >= day ? [{ ...due, day: index + 1 }] : [];
  })[0];
  const piece = content.collection.pieces.find(({ id }) => id === upcoming?.pieceId);
  return upcoming === undefined || piece === undefined
    ? undefined
    : { name: piece.name, day: upcoming.day };
}

export function selectLoginCalendar(state: GameState, content: Content): LoginCalendarView {
  const rules = content.loginCalendar;
  const due = nextCalendarReward(state, rules);
  if (due === undefined) return { status: 'hidden' };
  const waiting = isCalendarDayWaiting(state);
  const day = calendarDayOf(state, content);
  return {
    status: waiting ? 'ready' : 'claimed',
    day,
    days: rules.days.map((reward, index) => ({
      day: index + 1,
      status: dayStatus(index + 1, { day, waiting }),
      kind: calendarRewardDue(state, { reward, rules }).kind,
    })),
    reward: rewardView(due, content),
    nextPiece: nextPieceFrom(day, state, content),
  };
}
