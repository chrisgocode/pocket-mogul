import type { CommandResult } from './commands';
import { freshGameState, type GameState } from './gameState';
import { dollarPrice } from './money';
import type { PriceAlert } from './priceAlertRules';
import {
  applyRemovePriceAlert,
  applySeePriceAlerts,
  applySetPriceAlert,
  withPriceAlerts,
} from './priceAlerts';

const instruments = [
  {
    id: 'wag',
    market: 'stocks' as const,
    sector: 'pets',
    initialPrice: dollarPrice('10'),
    assetShockBps: 10,
  },
];
const fresh = freshGameState({ saveId: 'alerts', economyVersion: 3, wallMs: 0 });

const above = (price: string): PriceAlert => ({
  assetId: 'wag',
  direction: 'above',
  price: dollarPrice(price),
});
const below = (price: string): PriceAlert => ({ ...above(price), direction: 'below' });
const set = (state: GameState, alert: PriceAlert) =>
  applySetPriceAlert(state, { ...alert, instruments });
const stateAfter = (result: CommandResult) => (result.ok ? result.state : fresh);
const priced = (state: GameState, price: string, tick = 1): GameState => ({
  ...state,
  market: { ...state.market, tick, quotes: { wag: dollarPrice(price) } },
});

describe('price alerts (STK08)', () => {
  it('waits for one price above and one below, and replaces an alert on the same side', () => {
    const both = stateAfter(set(stateAfter(set(fresh, above('12'))), below('8')));
    expect(both.priceAlerts.waiting).toEqual([above('12'), below('8')]);
    const moved = stateAfter(set(both, above('15')));
    expect(moved.priceAlerts.waiting).toEqual([below('8'), above('15')]);
    expect(stateAfter(applyRemovePriceAlert(moved, below('8'))).priceAlerts.waiting).toEqual([
      above('15'),
    ]);
  });

  it('refuses an unknown asset and a price that is already reached', () => {
    const reached = { ok: false, error: 'ALERT_ALREADY_REACHED' };
    expect(set(fresh, above('10'))).toEqual(reached);
    expect(set(fresh, below('11'))).toEqual(reached);
    expect(set(fresh, { ...above('12'), assetId: 'nothing' })).toEqual({
      ok: false,
      error: 'UNKNOWN_ASSET',
    });
  });

  it('fires once, the first time the price gets there', () => {
    const waiting = stateAfter(set(fresh, above('12')));
    const early = priced(waiting, '11.99');
    expect(withPriceAlerts(early)).toBe(early);
    const hit = withPriceAlerts(priced(waiting, '12.40', 7));
    expect(hit.priceAlerts).toMatchObject({
      waiting: [],
      reached: [{ ...above('12'), tick: 7, standing: 'new' }],
    });
    const again = priced(stateAfter(applySeePriceAlerts(hit)), '13', 8);
    expect(withPriceAlerts(again)).toBe(again);
    expect(again.priceAlerts.reached[0]?.standing).toBe('seen');
  });

  it('keeps the last ten reached alerts, newest first', () => {
    const ticks = Array.from({ length: 12 }, (_, tick) => tick + 1);
    const state = ticks.reduce(
      (current, tick) =>
        withPriceAlerts(
          priced(stateAfter(set(priced(current, '10', tick), above('12'))), '12', tick),
        ),
      fresh,
    );
    expect(state.priceAlerts.reached.map(({ tick }) => tick)).toEqual([
      12, 11, 10, 9, 8, 7, 6, 5, 4, 3,
    ]);
  });
});
