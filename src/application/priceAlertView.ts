import type { Coin, Content, Stock } from '@/content';
import type { GameState } from '@/domain/gameState';
import { quoteOf } from '@/domain/market';
import { dollarPrice, formatPrice, priceMicros, type PriceMicros } from '@/domain/money';
import type {
  AlertDirection,
  AlertNotifications,
  PriceAlert,
  ReachedAlert,
} from '@/domain/priceAlertRules';

import type { GameSnapshot } from './game';

type AlertAsset = Stock | Coin;

export type AlertLine = {
  readonly alert: PriceAlert;
  readonly asset: AlertAsset;
  readonly nowPrice: PriceMicros;
};

export type ReachedLine = AlertLine & Pick<ReachedAlert, 'tick'>;

export type PriceAlertsView = {
  readonly waiting: readonly AlertLine[];
  readonly reached: readonly ReachedLine[];
  readonly notifications: AlertNotifications;
};

const findAsset = (content: Content, assetId: string): AlertAsset | undefined =>
  [...content.stocks, ...content.coins].find((asset) => asset.id === assetId);

export function hasPriceAlerts(content: Content, assetId: string): boolean {
  return findAsset(content, assetId) !== undefined;
}

function line(
  alert: PriceAlert,
  { snapshot, content }: { snapshot: GameSnapshot; content: Content },
): AlertLine[] {
  const asset = findAsset(content, alert.assetId);
  if (asset === undefined) return [];
  return [{ alert, asset, nowPrice: quoteOf(snapshot.state.market, asset) }];
}

export function selectPriceAlerts(snapshot: GameSnapshot, content: Content): PriceAlertsView {
  const { waiting, reached, notifications } = snapshot.state.priceAlerts;
  const context = { snapshot, content };
  return {
    waiting: waiting.flatMap((alert) => line(alert, context)),
    reached: reached.flatMap((alert) =>
      line(alert, context).map((each) => Object.assign({ tick: alert.tick }, each)),
    ),
    notifications,
  };
}

export function alertText({ direction, price }: Pick<PriceAlert, 'direction' | 'price'>): string {
  return `${direction === 'above' ? 'At or above' : 'At or below'} ${formatPrice(price)}`;
}

export function reachedText(alert: PriceAlert, content: Content): string {
  const name = findAsset(content, alert.assetId)?.name ?? alert.assetId;
  const verb = alert.direction === 'above' ? 'rose to' : 'fell to';
  return `${name} ${verb} ${formatPrice(alert.price)}`;
}

export function newAlertsText(state: GameState, content: Content): string | undefined {
  const [latest, ...others] = state.priceAlerts.reached.filter(
    ({ standing }) => standing === 'new',
  );
  if (latest === undefined) return undefined;
  const text = reachedText(latest, content);
  return others.length === 0 ? text : `${text}, and ${others.length} more`;
}

export type EnteredAlert =
  | { readonly status: 'empty' }
  | { readonly status: 'invalid' }
  | { readonly status: 'at_price' }
  | { readonly status: 'ready'; readonly direction: AlertDirection; readonly price: PriceMicros };

function parsedPrice(text: string): PriceMicros | undefined {
  try {
    const price = dollarPrice(text);
    return price > 0n ? price : undefined;
  } catch {
    return undefined;
  }
}

export function readAlertPrice(text: string, nowPrice: PriceMicros): EnteredAlert {
  if (text.trim() === '') return { status: 'empty' };
  const price = parsedPrice(text);
  if (price === undefined) return { status: 'invalid' };
  if (price === nowPrice) return { status: 'at_price' };
  return { status: 'ready', direction: price > nowPrice ? 'above' : 'below', price };
}

const PERCENT = 100n;

export function shiftedPrice(nowPrice: PriceMicros, percent: number): PriceMicros {
  return priceMicros((nowPrice * (PERCENT + BigInt(percent))) / PERCENT);
}
