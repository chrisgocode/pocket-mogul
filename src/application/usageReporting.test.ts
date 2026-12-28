import { DatabaseSync } from 'node:sqlite';

import { nodeSqliteDriver } from '@/infrastructure/nodeSqliteDriver';
import { sqlUsageOutbox } from '@/infrastructure/sqlUsageOutbox';

import type { TelemetryEvent } from './telemetry';
import { fakeClock } from './testGame';
import {
  BATCH_LIMIT,
  RETRY_DELAY_MS,
  SEND_DELAY_MS,
  usageReporter,
  type UsageBatch,
  type UsageService,
} from './usageReporting';

const START_MS = 1_800_000_000_000;

type Delivery = Awaited<ReturnType<UsageService['deliver']>>;

const event = (name: TelemetryEvent['name'], details = {}): TelemetryEvent => ({
  name,
  details,
  economyVersion: 3,
  schemaVersion: 2,
  simulationMs: 120_000,
  state: {
    walletLevel: 1,
    totalAcceptedTaps: 40,
    businessesOwned: 0,
    propertiesOwned: 0,
    rentedProperties: 0,
    positionsHeld: 0,
    highestUnlockedTier: 1,
    peakNetWorthCents: '12345',
    tutorialStepsCompleted: 1,
    goalsCompleted: 0,
  },
});

function idsFrom(prefix: string) {
  const issued: string[] = [];
  return () => {
    issued.push(prefix);
    return `${prefix}-${issued.length}`;
  };
}

const neverDelivers = () => Promise.reject(new Error('should not be called'));

const settled = () =>
  new Promise<void>((resolve) => {
    setImmediate(resolve);
  });

function launch(database: DatabaseSync, name: string) {
  const clock = fakeClock(START_MS);
  const batches: UsageBatch[] = [];
  const service: { answer: Delivery } = { answer: 'accepted' };
  const createId = idsFrom(name);
  const reporter = usageReporter({
    outbox: sqlUsageOutbox(() => Promise.resolve(nodeSqliteDriver(database)), createId),
    service: {
      deliver: (batch) => {
        batches.push(batch);
        return Promise.resolve(service.answer);
      },
    },
    clock,
    createId,
  });
  const wait = async (ms: number) => {
    await settled();
    clock.advance(ms);
    await settled();
  };
  return { reporter, batches, service, wait };
}

const names = (batch: UsageBatch | undefined) => batch?.events.map(({ name }) => name);

describe('usage reporting', () => {
  it('collects events and sends them together after a short delay', async () => {
    const { reporter, batches, wait } = launch(new DatabaseSync(':memory:'), 'a');
    reporter.record(event('tutorial_step', { step: 'tap' }));
    reporter.record(event('store_opened'));
    await wait(SEND_DELAY_MS - 1);
    expect(batches).toEqual([]);
    await wait(1);
    expect(batches.map(names)).toEqual([['tutorial_step', 'store_opened']]);
    expect(batches[0]?.events[0]).toMatchObject({
      atWallMs: START_MS,
      properties: { step: 'tap', peakNetWorthDollars: 123.45, simulationMinutes: 2 },
    });
    await wait(RETRY_DELAY_MS);
    expect(batches).toHaveLength(1);
  });

  it('sends at once when the player leaves', async () => {
    const { reporter, batches, wait } = launch(new DatabaseSync(':memory:'), 'a');
    reporter.record(event('tutorial_step'));
    reporter.record(event('session_ended', { playedMs: 5000 }));
    await wait(0);
    expect(batches.map(names)).toEqual([['tutorial_step', 'session_ended']]);
  });

  it('leaves out events that repeat too often to be worth sending', async () => {
    const { reporter, batches, wait } = launch(new DatabaseSync(':memory:'), 'a');
    reporter.record(event('taps_aggregated'));
    reporter.record(event('session_ended'));
    await wait(0);
    expect(batches.map(names)).toEqual([['session_ended']]);
  });

  it('retries the same events after failing to reach the service', async () => {
    const { reporter, batches, service, wait } = launch(new DatabaseSync(':memory:'), 'a');
    service.answer = 'unreachable';
    reporter.record(event('session_ended'));
    await wait(0);
    service.answer = 'accepted';
    await wait(RETRY_DELAY_MS);
    expect(batches).toHaveLength(2);
    expect(batches[1]).toEqual(batches[0]);
    await wait(RETRY_DELAY_MS);
    expect(batches).toHaveLength(2);
  });

  it('drops events the service refuses for good', async () => {
    const { reporter, batches, service, wait } = launch(new DatabaseSync(':memory:'), 'a');
    service.answer = 'rejected';
    reporter.record(event('session_ended'));
    await wait(RETRY_DELAY_MS);
    await wait(RETRY_DELAY_MS);
    expect(batches).toHaveLength(1);
  });

  it('sends a long backlog in several batches', async () => {
    const { reporter, batches, wait } = launch(new DatabaseSync(':memory:'), 'a');
    Array.from({ length: BATCH_LIMIT + 1 }, () => reporter.record(event('store_opened')));
    await wait(SEND_DELAY_MS);
    expect(batches.map((batch) => batch.events.length)).toEqual([BATCH_LIMIT, 1]);
  });

  it('gives a new session its own id and keeps it for a cold launch', async () => {
    const { reporter, batches, wait } = launch(new DatabaseSync(':memory:'), 'a');
    reporter.record(event('offline_settled'));
    reporter.record(event('session_started', { launch: 'cold' }));
    reporter.record(event('session_started', { launch: 'return' }));
    await wait(0);
    const sessions = batches.flatMap((batch) =>
      batch.events.map(({ properties }) => properties['sessionId']),
    );
    expect(sessions[0]).toBe(sessions[1]);
    expect(sessions[2]).not.toBe(sessions[1]);
  });
});

describe('usage reporting across launches and choices', () => {
  it('keeps unsent events and the random player id for the next launch', async () => {
    const database = new DatabaseSync(':memory:');
    const offline = launch(database, 'first');
    offline.service.answer = 'unreachable';
    offline.reporter.record(event('session_ended'));
    await offline.wait(0);
    const online = launch(database, 'second');
    online.reporter.record(event('session_started'));
    await online.wait(0);
    expect(names(online.batches[0])).toEqual(['session_ended', 'session_started']);
    expect(online.batches[0]?.installId).toBe(offline.batches[0]?.installId);
  });

  it('forgets unsent events and records nothing once sharing is off', async () => {
    const database = new DatabaseSync(':memory:');
    const { reporter, batches, wait } = launch(database, 'a');
    reporter.record(event('store_opened'));
    await reporter.sharing.choose('off');
    reporter.record(event('session_ended'));
    await wait(SEND_DELAY_MS);
    expect(batches).toEqual([]);
    const next = launch(database, 'b');
    next.reporter.record(event('session_started'));
    await next.wait(0);
    expect(next.reporter.sharing.getSnapshot()).toBe('off');
    expect(next.batches).toEqual([]);
    await next.reporter.sharing.choose('on');
    next.reporter.record(event('session_ended'));
    await next.wait(0);
    expect(next.batches.map(names)).toEqual([['session_ended']]);
  });

  it('sends nothing and does not throw when its storage cannot open', async () => {
    const reporter = usageReporter({
      outbox: sqlUsageOutbox(() => Promise.reject(new Error('disk full')), idsFrom('a')),
      service: { deliver: neverDelivers },
      clock: fakeClock(START_MS),
      createId: idsFrom('b'),
    });
    reporter.record(event('session_ended'));
    await settled();
    expect(reporter.sharing.getSnapshot()).toBe('loading');
  });
});
