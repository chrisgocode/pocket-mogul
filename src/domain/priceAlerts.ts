import type { CommandResult } from './commands';
import type { GameState } from './gameState';
import { advanceMarket, quoteOf } from './market';
import type { MarketEconomy, MarketInstrument } from './marketRules';
import { moneyCents, type PriceMicros } from './money';
import type { AlertNotifications, PriceAlert, PriceAlerts, ReachedAlert } from './priceAlertRules';

const REACHED_ALERTS_KEPT = 10;

type AlertPlace = Omit<PriceAlert, 'price'>;

function alertReached({ direction, price }: PriceAlert, now: PriceMicros): boolean {
  return direction === 'above' ? now >= price : now <= price;
}

function changed(state: GameState, change: Partial<PriceAlerts>): CommandResult {
  const priceAlerts = { ...state.priceAlerts, ...change };
  return { ok: true, state: { ...state, priceAlerts }, cashChangeCents: moneyCents(0) };
}

const elsewhere = (alerts: readonly PriceAlert[], place: AlertPlace) =>
  alerts.filter((alert) => alert.assetId !== place.assetId || alert.direction !== place.direction);

export function applySetPriceAlert(
  state: GameState,
  order: PriceAlert & { readonly instruments: readonly MarketInstrument[] },
): CommandResult {
  const { instruments, assetId, direction, price } = order;
  const instrument = instruments.find((each) => each.id === assetId);
  if (instrument === undefined) return { ok: false, error: 'UNKNOWN_ASSET' };
  const alert = { assetId, direction, price };
  if (alertReached(alert, quoteOf(state.market, instrument)))
    return { ok: false, error: 'ALERT_ALREADY_REACHED' };
  return changed(state, { waiting: [...elsewhere(state.priceAlerts.waiting, alert), alert] });
}

export function applyRemovePriceAlert(state: GameState, place: AlertPlace): CommandResult {
  return changed(state, { waiting: elsewhere(state.priceAlerts.waiting, place) });
}

export function applySeePriceAlerts(state: GameState): CommandResult {
  const reached = state.priceAlerts.reached.map((alert) =>
    Object.assign({}, alert, { standing: 'seen' as const }),
  );
  return changed(state, { reached });
}

export function applySetAlertNotifications(
  state: GameState,
  notifications: AlertNotifications,
): CommandResult {
  return changed(state, { notifications });
}

export function withPriceAlerts(state: GameState): GameState {
  const { priceAlerts, market } = state;
  const isReached = (alert: PriceAlert) => {
    const now = market.quotes[alert.assetId];
    return now !== undefined && alertReached(alert, now);
  };
  const hits = priceAlerts.waiting
    .filter(isReached)
    .map((alert): ReachedAlert =>
      Object.assign({ tick: market.tick, standing: 'new' as const }, alert),
    );
  if (hits.length === 0) return state;
  return {
    ...state,
    priceAlerts: {
      ...priceAlerts,
      waiting: priceAlerts.waiting.filter((alert) => !isReached(alert)),
      reached: [...hits, ...priceAlerts.reached].slice(0, REACHED_ALERTS_KEPT),
    },
  };
}

export type UpcomingAlert = PriceAlert & { readonly inMs: number };

type LookAhead = { readonly withinMs: number; readonly economy: MarketEconomy };

export function upcomingAlerts(state: GameState, ahead: LookAhead): UpcomingAlert[] {
  const { economy, withinMs } = ahead;
  const { tickMs } = economy.rules;
  const { simulationMs } = state.clock;
  const lastTick = Math.floor((simulationMs + withinMs) / tickMs);
  const found: UpcomingAlert[] = [];
  let current = state;
  for (let tick = state.market.tick + 1; tick <= lastTick; tick += 1) {
    if (current.priceAlerts.waiting.length === 0) break;
    const { market } = advanceMarket(current.market, { toTick: tick, economy });
    current = withPriceAlerts({ ...current, market });
    for (const { assetId, direction, price } of current.priceAlerts.reached.filter(
      (alert) => alert.tick === tick,
    ))
      found.push({ assetId, direction, price, inMs: tick * tickMs - simulationMs });
  }
  return found;
}
