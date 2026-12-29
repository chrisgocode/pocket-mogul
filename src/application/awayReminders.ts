import type { Content } from '@/content';
import { listPriceCents } from '@/domain/collection/appraisal';
import { lotsOnOffer } from '@/domain/collection/offer';
import { collectionDayOf } from '@/domain/collection/rules';
import { comebackAfterMs, comebackCashCents } from '@/domain/comeback';
import type { GameState } from '@/domain/gameState';
import { nextCalendarReward } from '@/domain/loginCalendar';
import { formatMoneyCompact } from '@/domain/money';
import { passiveIncomePerMinuteCents } from '@/domain/passiveIncome';
import type { ReminderKind } from '@/domain/reminders';

import { durationText } from './clockText';
import { collectionEconomy, passiveEconomy, type EconomyVersions } from './economy';
import { calendarDayOf } from './loginCalendarView';
import type { Clock, ScheduledNotification } from './ports';
import { offlineCapMs } from './purchaseEffects';

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const MINUTES_PER_HOUR = 60;
const FIRST_HOUR = 9;
const LAST_HOUR = 21;
const FIRST_MINUTE = FIRST_HOUR * MINUTES_PER_HOUR;
const LAST_MINUTE = LAST_HOUR * MINUTES_PER_HOUR;
const MINUTES_PER_DAY = DAY_MS / MINUTE_MS;

type Wanted = { readonly title: string; readonly body: string; readonly inMs: number };

type Away = {
  readonly left: GameState;
  readonly paidUp: GameState;
  readonly capMs: number;
  readonly content: Content;
};

export type AwayContext = EconomyVersions & { readonly clock: Clock };

function earningsFull({ left, capMs, content }: Away): Wanted[] {
  if (passiveIncomePerMinuteCents(left, passiveEconomy(content)) <= 0n) return [];
  return [
    {
      title: 'Your earnings are full',
      body: 'You have earned all you can while away. Come back to start earning again.',
      inMs: capMs,
    },
  ];
}

function rareLot({ paidUp, capMs, content }: Away): Wanted[] {
  const economy = collectionEconomy(content);
  const valuing = { ...collectionDayOf(paidUp, economy.rules), economy };
  const lot = lotsOnOffer(paidUp, economy).find(
    (piece) =>
      piece.rarity === 'rare' &&
      listPriceCents(piece, valuing) <= paidUp.cashCents &&
      !paidUp.collectibles.some((owned) => owned.pieceId === piece.id),
  );
  const piece = content.collection.pieces.find(({ id }) => id === lot?.id);
  if (piece === undefined) return [];
  return [
    {
      title: 'A rare lot is up for auction',
      body: `${piece.name} is at the auction house, and you can afford it.`,
      inMs: Math.max(capMs, DAY_MS),
    },
  ];
}

function calendarDay({ paidUp, content }: Away): Wanted[] {
  const due = nextCalendarReward(paidUp, content.loginCalendar);
  if (due === undefined) return [];
  const piece =
    due.kind === 'piece'
      ? content.collection.pieces.find(({ id }) => id === due.pieceId)?.name
      : undefined;
  const reward = due.kind === 'cash' ? formatMoneyCompact(due.cents) : (piece ?? 'a new piece');
  return [
    {
      title: `Day ${calendarDayOf(paidUp, content)} of your calendar is ready`,
      body: `Today's reward: ${reward}.`,
      inMs: DAY_MS,
    },
  ];
}

function comebackGifts({ paidUp, content }: Away): Wanted[] {
  const { comeback: rules } = content;
  return rules.tiers.map((tier) => {
    const awayMs = comebackAfterMs(tier);
    const cash = formatMoneyCompact(comebackCashCents(paidUp, { awayMs, rules }));
    return {
      title: 'A welcome-back gift is waiting',
      body: `${cash} and +${rules.boostPercent}% business profit for ${durationText(rules.boostMs)}.`,
      inMs: awayMs,
    };
  });
}

const WANTED: Readonly<Record<ReminderKind, (away: Away) => Wanted[]>> = {
  earnings: earningsFull,
  lots: rareLot,
  calendar: calendarDay,
  comeback: comebackGifts,
};

const IN_ORDER: readonly ReminderKind[] = ['earnings', 'lots', 'calendar', 'comeback'];

function inWakingHours(wallMs: number, clock: Clock): number {
  const minute = clock.localMinuteOfDay(wallMs);
  if (minute < FIRST_MINUTE) return wallMs + (FIRST_MINUTE - minute) * MINUTE_MS;
  if (minute < LAST_MINUTE) return wallMs;
  return wallMs + (MINUTES_PER_DAY - minute + FIRST_MINUTE) * MINUTE_MS;
}

function firstFreeDay(
  wallMs: number,
  taken: { readonly dayKeys: readonly string[]; readonly clock: Clock },
): number {
  const awake = inWakingHours(wallMs, taken.clock);
  return taken.dayKeys.includes(taken.clock.localDayKey(awake))
    ? firstFreeDay(awake + DAY_MS, taken)
    : awake;
}

function whenPaidUp(state: GameState, capMs: number): GameState {
  const simulationMs = state.clock.simulationMs + capMs;
  return { ...state, clock: { ...state.clock, simulationMs } };
}

export type ReminderPlan = {
  readonly notifications: readonly ScheduledNotification[];
  readonly plannedWallMs: readonly number[];
};

export function planReminders(left: GameState, context: AwayContext): ReminderPlan {
  const { clock, content } = context;
  const { switches, plannedWallMs } = left.reminders;
  const now = clock.wallMs();
  const sent = plannedWallMs.filter((wallMs) => wallMs <= now).slice(-1);
  const kinds = IN_ORDER.filter((kind) => switches[kind] === 'on');
  if (kinds.length === 0) return { notifications: [], plannedWallMs: sent };
  const capMs = offlineCapMs(left, content);
  const away = { left, capMs, content, paidUp: whenPaidUp(left, capMs) };
  const placed = kinds
    .flatMap((kind) => WANTED[kind](away))
    .reduce<readonly (Wanted & { wallMs: number })[]>((planned, wanted) => {
      const dayKeys = [...sent, ...planned.map(({ wallMs }) => wallMs)].map(clock.localDayKey);
      const wallMs = firstFreeDay(now + wanted.inMs, { dayKeys, clock });
      return planned.concat(Object.assign({ wallMs }, wanted));
    }, []);
  return {
    notifications: placed.map(({ title, body, wallMs }) => ({
      channel: 'reminders',
      title,
      body,
      inMs: wallMs - now,
    })),
    plannedWallMs: [...sent, ...placed.map(({ wallMs }) => wallMs)],
  };
}
