import { readFileSync } from 'node:fs';

import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { NO_REMINDERS, REMINDER_KINDS, type ReminderSwitches } from '@/domain/reminders';
import { ownedBusiness } from '@/domain/testRules';

import { planReminders } from './awayReminders';
import type { NotificationPort, ScheduledNotification } from './ports';
import { selectReturnSummary } from './returnSummaryView';
import {
  currentState,
  fakeClock,
  startTestGameFrom,
  withoutIncidents,
  type TestGame,
} from './testGame';

const content = withoutIncidents(getContent());
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const MIDNIGHT_MS = 20_833 * DAY_MS;
const baseline = readFileSync(new URL('fixtures/save-baseline.json', import.meta.url), 'utf8');
const ALL_ON: ReminderSwitches = { earnings: 'on', lots: 'on', calendar: 'on', comeback: 'on' };

const leftAt = (hour: number, change: Partial<GameState> = {}): GameState => ({
  ...freshGameState({
    saveId: 'reminders',
    economyVersion: CURRENT_ECONOMY_VERSION,
    wallMs: MIDNIGHT_MS + hour * HOUR_MS,
  }),
  businesses: [ownedBusiness('vending')],
  reminders: { ...NO_REMINDERS, ask: 'answered', switches: ALL_ON },
  ...change,
});

const only = (kind: keyof ReminderSwitches) => ({
  reminders: { ...NO_REMINDERS, switches: { ...NO_REMINDERS.switches, [kind]: 'on' as const } },
});

const planFor = (state: GameState) =>
  planReminders(state, { content, clock: fakeClock(state.clock.lastWallCheckpointMs) });

const hoursOf = (planned: readonly number[]) =>
  planned.map((wallMs) => (wallMs - MIDNIGHT_MS) / HOUR_MS);

const lots = (cash: string) =>
  Array.from({ length: 30 }, (_unused, seed) => {
    const state = leftAt(10, {
      ...only('lots'),
      cashCents: dollars(cash),
      unlockedTiers: [1, 2],
    });
    const market = { ...state.market, seed: `lots-${seed}` };
    return planFor({ ...state, market }).notifications;
  }).flat();

function phone(permission: 'granted' | 'denied') {
  const scheduled: (readonly ScheduledNotification[])[] = [];
  const port: NotificationPort = {
    requestPermission: () => Promise.resolve(permission),
    replaceScheduled: (upcoming) => {
      scheduled.push(upcoming);
      return Promise.resolve();
    },
  };
  return { scheduled, port };
}

const remindersOf = ({ game }: TestGame) => game.getSnapshot().state.reminders;

describe('planning reminders (UX09)', () => {
  it('sends at most one a day, between 9 am and 9 pm', () => {
    const plans = Array.from({ length: 24 }, (_unused, hour) =>
      hoursOf(planFor(leftAt(hour, { cashCents: dollars('200,000') })).plannedWallMs),
    );
    const days = plans.map((hours) => hours.map((hour) => Math.floor(hour / 24)));
    expect(days.map((each) => new Set(each).size)).toEqual(days.map((each) => each.length));
    const times = plans.flat().map((hour) => hour % 24);
    expect(Math.min(...times)).toBeGreaterThanOrEqual(9);
    expect(Math.max(...times)).toBeLessThan(21);
  });

  it('waits for morning when earnings fill up at night', () => {
    expect(hoursOf(planFor(leftAt(10, only('earnings'))).plannedWallMs)).toEqual([18]);
    expect(hoursOf(planFor(leftAt(18, only('earnings'))).plannedWallMs)).toEqual([33]);
  });

  it('skips the rest of a day that already had one', () => {
    const { reminders } = only('earnings');
    const again = leftAt(12, {
      reminders: { ...reminders, plannedWallMs: [MIDNIGHT_MS + 9 * HOUR_MS] },
    });
    expect(hoursOf(planFor(again).plannedWallMs)).toEqual([9, 44]);
  });

  it('says nothing about earnings when nothing earns', () => {
    expect(planFor(leftAt(10, { ...only('earnings'), businesses: [] })).notifications).toEqual([]);
  });

  it('names a rare lot only when the player can afford it', () => {
    expect(lots('1')).toEqual([]);
    expect(lots('900,000')[0]).toMatchObject({ title: 'A rare lot is up for auction' });
  });

  it('plans one welcome-back reminder for each gift', () => {
    const { notifications } = planFor(leftAt(10, only('comeback')));
    expect(notifications.map(({ inMs }) => inMs / DAY_MS)).toEqual([3, 7, 14, 30]);
    expect(notifications[0]?.body).toBe('$50.00 and +50% business profit for 48h.');
  });
});

describe('reminders in a game (UX09)', () => {
  it('reminds once the earnings the player then finds are full', async () => {
    const { port, scheduled } = phone('granted');
    const session = await startTestGameFrom(leftAt(10), { content, notifications: port });
    await session.game.pause();
    const [upcoming] = scheduled.slice(-1) as [readonly ScheduledNotification[]];
    session.clock.advance(10 * HOUR_MS);
    await session.game.resume();
    expect(scheduled.at(-1)).toEqual([]);
    const { state } = session.game.getSnapshot();
    expect(selectReturnSummary(state, content)?.totalCents).toBe(dollars('2,400'));
    expect(upcoming[0]).toMatchObject({
      title: 'Your earnings are full',
      inMs: 8 * HOUR_MS,
    });
    expect(remindersOf(session).plannedWallMs.length).toBeGreaterThan(1);
  });

  it('schedules nothing until the player turns reminders on', async () => {
    const { port, scheduled } = phone('granted');
    const state = leftAt(10, { reminders: NO_REMINDERS });
    const session = await startTestGameFrom(state, { content, notifications: port });
    await session.game.pause();
    expect(scheduled.flat()).toEqual([]);
    expect(await session.game.reminders.turnOn(REMINDER_KINDS)).toBe('on');
    await session.game.reminders.turnOff('lots');
    expect(remindersOf(session)).toMatchObject({
      ask: 'answered',
      switches: { ...ALL_ON, lots: 'off' },
    });
  });

  it('stays off when the phone refuses, and stops asking once declined', async () => {
    const { port } = phone('denied');
    const state = leftAt(10, { reminders: NO_REMINDERS });
    const session = await startTestGameFrom(state, { content, notifications: port });
    expect(await session.game.reminders.turnOn(REMINDER_KINDS)).toBe('denied');
    expect(remindersOf(session)).toEqual(NO_REMINDERS);
    await session.game.reminders.decline();
    expect(remindersOf(session)).toEqual({ ...NO_REMINDERS, ask: 'answered' });
  });

  it('starts off and unasked in an older save', () => {
    expect(currentState(baseline).reminders).toEqual(NO_REMINDERS);
  });
});
