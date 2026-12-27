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
  readonly content: Content;
  readonly createId: () => string;
  readonly stateNow: () => GameState;
  readonly dispatch: (envelope: CommandEnvelope) => Promise<CommandOutcome>;
};

function alertsWhileAway(state: GameState, content: Content): ScheduledNotification[] {
  if (state.priceAlerts.notifications === 'off') return [];
  return upcomingAlerts(state, {
    withinMs: offlineCapMs(state, content),
    economy: marketEconomy(content, state),
  }).map((alert) => ({
    title: reachedText(alert, content),
    body: 'Your price alert was reached.',
    inMs: alert.inMs,
  }));
}

export function alertNotifications(context: AlertContext) {
  const { notifications, content, createId, stateNow, dispatch } = context;
  const replace = async (upcoming: readonly ScheduledNotification[]) => {
    await notifications?.replaceScheduled(upcoming).catch(() => undefined);
  };
  const setTo = (value: 'on' | 'off') =>
    dispatch({
      id: createId(),
      command: { type: 'SetAlertNotifications', notifications: value },
    });
  const controls: AlertNotificationControls = {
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
  return {
    controls,
    left: () => replace(alertsWhileAway(stateNow(), content)),
    returned: () => replace([]),
  };
}
