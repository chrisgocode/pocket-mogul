import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState, type GameState } from '@/domain/gameState';
import { quoteOf } from '@/domain/market';
import { dollarPrice } from '@/domain/money';
import type { PriceAlert } from '@/domain/priceAlertRules';
import { sortedBy } from '@/domain/sortedBy';

import type { NotificationPort, ScheduledNotification } from './ports';
import { newAlertsText, readAlertPrice, selectPriceAlerts, shiftedPrice } from './priceAlertView';
import { encodeSave } from './saveFormat';
import { currentState, startTestGameFrom, withoutIncidents, type TestGame } from './testGame';

const content = withoutIncidents(getContent());
const TICK_MS = content.economy.market.tickMs;
const AWAY_TICKS = 60;
const LEFT_AT_MS = 1_800_000_000_000;
const [stock] = content.stocks as [(typeof content.stocks)[number]];
const fresh = freshGameState({
  saveId: 'alerts',
  economyVersion: CURRENT_ECONOMY_VERSION,
  wallMs: LEFT_AT_MS,
});
const start = quoteOf(fresh.market, stock);
const nearby: readonly PriceAlert[] = [
  { assetId: stock.id, direction: 'above', price: shiftedPrice(start, 1) },
  { assetId: stock.id, direction: 'below', price: shiftedPrice(start, -1) },
];

const withAlerts = (notifications: 'on' | 'off'): GameState => ({
  ...fresh,
  priceAlerts: { waiting: nearby, reached: [], notifications },
});

function phone(permission: 'granted' | 'denied') {
  const asked: string[] = [];
  const scheduled: (readonly ScheduledNotification[])[] = [];
  const port: NotificationPort = {
    requestPermission: () => {
      asked.push(permission);
      return Promise.resolve(permission);
    },
    replaceScheduled: (upcoming) => {
      scheduled.push(upcoming);
      return Promise.resolve();
    },
  };
  return { asked, scheduled, port };
}

const alertsOf = ({ game }: TestGame) => game.getSnapshot().state.priceAlerts;

async function stayOpen(session: TestGame, ticks: number): Promise<void> {
  if (ticks === 0) return;
  session.clock.advance(TICK_MS);
  await session.game.checkpoint();
  await stayOpen(session, ticks - 1);
}

describe('price alerts in a game (STK08)', () => {
  it('reaches the same alerts at the same ticks open and closed', async () => {
    const open = await startTestGameFrom(withAlerts('off'), { content });
    await stayOpen(open, AWAY_TICKS);
    const closed = await startTestGameFrom(withAlerts('off'), { content });
    const back = await closed.restart({ awayMs: AWAY_TICKS * TICK_MS });
    expect(alertsOf(back).reached.length).toBeGreaterThan(0);
    expect(alertsOf(back)).toEqual(alertsOf(open));
  });

  it('schedules what the market will do while away, and clears it on return', async () => {
    const { port, scheduled } = phone('granted');
    const session = await startTestGameFrom(withAlerts('on'), { content, notifications: port });
    await session.game.pause();
    const [upcoming] = scheduled.slice(-1) as [readonly ScheduledNotification[]];
    expect(upcoming[0]).toMatchObject({ body: 'Your price alert was reached.' });
    session.clock.advance(AWAY_TICKS * TICK_MS);
    await session.game.resume();
    expect(scheduled.at(-1)).toEqual([]);
    const reachedInMs = alertsOf(session).reached.map(({ tick }) => tick * TICK_MS);
    expect(sortedBy(reachedInMs, (first, second) => first < second)).toEqual(
      upcoming.map(({ inMs }) => inMs).filter((inMs) => inMs <= AWAY_TICKS * TICK_MS),
    );
  });

  it('asks for permission only when notifications are turned on', async () => {
    const { port, asked, scheduled } = phone('granted');
    const session = await startTestGameFrom(withAlerts('off'), { content, notifications: port });
    await session.game.pause();
    await session.game.resume();
    expect(asked).toEqual([]);
    expect(scheduled.flat()).toEqual([]);
    expect(await session.game.alertNotifications.turnOn()).toBe('on');
    expect(asked).toHaveLength(1);
    expect(alertsOf(session).notifications).toBe('on');
    await session.game.alertNotifications.turnOff();
    expect(alertsOf(session).notifications).toBe('off');
  });

  it('stays off when the phone refuses', async () => {
    const { port } = phone('denied');
    const session = await startTestGameFrom(withAlerts('off'), { content, notifications: port });
    expect(await session.game.alertNotifications.turnOn()).toBe('denied');
    expect(alertsOf(session).notifications).toBe('off');
  });
});

describe('price alert text and saves (STK08)', () => {
  it('round trips through the save', () => {
    const [alert] = nearby as [PriceAlert];
    const saved = {
      ...withAlerts('on'),
      priceAlerts: {
        waiting: nearby,
        reached: [{ ...alert, tick: 4, standing: 'new' as const }],
        notifications: 'on' as const,
      },
    };
    expect(currentState(encodeSave(saved)).priceAlerts).toEqual(saved.priceAlerts);
  });

  it('names what was reached and lists what waits', async () => {
    const session = await startTestGameFrom(withAlerts('off'), { content });
    const { waiting } = selectPriceAlerts(session.game.getSnapshot(), content);
    expect(waiting.map(({ asset }) => asset.name)).toEqual([stock.name, stock.name]);
    const reached = [
      { assetId: stock.id, direction: 'above' as const, price: dollarPrice('30') },
      { assetId: stock.id, direction: 'below' as const, price: dollarPrice('20') },
    ].map((alert) => Object.assign(alert, { tick: 1, standing: 'new' as const }));
    const state = { ...fresh, priceAlerts: { ...fresh.priceAlerts, reached } };
    expect(newAlertsText(state, content)).toBe(`${stock.name} rose to $30.00, and 1 more`);
  });

  it('reads a typed price against the price now', () => {
    const now = dollarPrice('25');
    expect(readAlertPrice('', now)).toEqual({ status: 'empty' });
    expect(readAlertPrice('abc', now)).toEqual({ status: 'invalid' });
    expect(readAlertPrice('0', now)).toEqual({ status: 'invalid' });
    expect(readAlertPrice('25', now)).toEqual({ status: 'at_price' });
    expect(readAlertPrice('26.5', now)).toEqual({
      status: 'ready',
      direction: 'above',
      price: dollarPrice('26.5'),
    });
    expect(readAlertPrice('24', now)).toMatchObject({ direction: 'below' });
  });
});
