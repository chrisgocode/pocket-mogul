import type { CommandEnvelope, CommandOutcome } from '@/domain/commands';
import type { GameState } from '@/domain/gameState';
import type { ReminderKind, ReminderSwitches } from '@/domain/reminders';

import { alertNotifications, alertsWhileAway } from './alertNotifications';
import { planReminders, type AwayContext } from './awayReminders';
import type { NotificationPort, ScheduledNotification } from './ports';

export type ReminderControls = {
  readonly turnOn: (kinds: readonly ReminderKind[]) => Promise<'on' | 'denied'>;
  readonly turnOff: (kind: ReminderKind) => Promise<void>;
  readonly decline: () => Promise<void>;
};

export type NotificationContext = AwayContext & {
  readonly notifications: NotificationPort | undefined;
  readonly createId: () => string;
  readonly stateNow: () => GameState;
  readonly dispatch: (envelope: CommandEnvelope) => Promise<CommandOutcome>;
};

function reminderControls(context: NotificationContext): ReminderControls {
  const { notifications, createId, dispatch } = context;
  const set = (change: Partial<ReminderSwitches>) =>
    dispatch({ id: createId(), command: { type: 'SetReminders', change } });
  return {
    async turnOn(kinds) {
      const permission = await notifications?.requestPermission().catch(() => 'denied' as const);
      if (permission !== 'granted') return 'denied';
      const outcome = await set(Object.fromEntries(kinds.map((kind) => [kind, 'on'])));
      return outcome.ok ? 'on' : 'denied';
    },
    async turnOff(kind) {
      await set({ [kind]: 'off' });
    },
    async decline() {
      await set({});
    },
  };
}

export function awayNotifications(context: NotificationContext) {
  const { notifications, content, createId, stateNow, dispatch } = context;
  const replace = async (upcoming: readonly ScheduledNotification[]) => {
    await notifications?.replaceScheduled(upcoming).catch(() => undefined);
  };
  const remember = async (plannedWallMs: readonly number[]) => {
    if (String(plannedWallMs) === String(stateNow().reminders.plannedWallMs)) return;
    await dispatch({ id: createId(), command: { type: 'PlanReminders', plannedWallMs } });
  };
  return {
    controls: {
      alertNotifications: alertNotifications(context),
      reminders: reminderControls(context),
    },
    async left() {
      const state = stateNow();
      const plan = planReminders(state, context);
      await replace([...alertsWhileAway(state, content), ...plan.notifications]);
      await remember(plan.plannedWallMs);
    },
    returned: () => replace([]),
  };
}
