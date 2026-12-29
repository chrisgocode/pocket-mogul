import type { Content } from '@/content';
import type { CommandEnvelope, CommandOutcome } from '@/domain/commands';
import type { GameState } from '@/domain/gameState';
import { upcomingAlerts } from '@/domain/priceAlerts';

import { marketEconomy } from './economy';
import type { NotificationPort, ScheduledNotification } from './ports';
import { reachedText } from './priceAlertView';
import { offlineCapMs } from './purchaseEffects';

export type AlertNotificationControls = {
  readonly turnOn: () => Promise<'on' | 'denied'>;
  readonly turnOff: () => Promise<void>;
};

type AlertContext = {
  readonly notifications: NotificationPort | undefined;
  readonly createId: () => string;
  readonly dispatch: (envelope: CommandEnvelope) => Promise<CommandOutcome>;
};

export function alertsWhileAway(state: GameState, content: Content): ScheduledNotification[] {
  if (state.priceAlerts.notifications === 'off') return [];
  return upcomingAlerts(state, {
    withinMs: offlineCapMs(state, content),
    economy: marketEconomy(content, state),
  }).map((alert) => ({
    channel: 'price-alerts',
    title: reachedText(alert, content),
    body: 'Your price alert was reached.',
    inMs: alert.inMs,
  }));
}

export function alertNotifications(context: AlertContext): AlertNotificationControls {
  const { notifications, createId, dispatch } = context;
  const setTo = (value: 'on' | 'off') =>
    dispatch({
      id: createId(),
      command: { type: 'SetAlertNotifications', notifications: value },
    });
  return {
    async turnOn() {
      const permission = await notifications?.requestPermission().catch(() => 'denied' as const);
      if (permission !== 'granted') return 'denied';
      const outcome = await setTo('on');
      return outcome.ok ? 'on' : 'denied';
    },
    async turnOff() {
      await setTo('off');
    },
  };
}
