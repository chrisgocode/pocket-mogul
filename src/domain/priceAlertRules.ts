import type { PriceMicros } from './money';

export const ALERT_DIRECTIONS = ['above', 'below'] as const;
export const ALERT_NOTIFICATIONS = ['off', 'on'] as const;

export type AlertDirection = (typeof ALERT_DIRECTIONS)[number];
export type AlertNotifications = (typeof ALERT_NOTIFICATIONS)[number];

export type PriceAlert = {
  readonly assetId: string;
  readonly direction: AlertDirection;
  readonly price: PriceMicros;
};

export type ReachedAlert = PriceAlert & {
  readonly tick: number;
  readonly standing: 'new' | 'seen';
};

export type PriceAlerts = {
  readonly waiting: readonly PriceAlert[];
  readonly reached: readonly ReachedAlert[];
  readonly notifications: AlertNotifications;
};

export const NO_PRICE_ALERTS: PriceAlerts = { waiting: [], reached: [], notifications: 'off' };

export type PriceAlertCommand =
  | ({ readonly type: 'SetPriceAlert' } & PriceAlert)
  | ({ readonly type: 'RemovePriceAlert' } & Omit<PriceAlert, 'price'>)
  | { readonly type: 'SeePriceAlerts' }
  | { readonly type: 'SetAlertNotifications'; readonly notifications: AlertNotifications };
