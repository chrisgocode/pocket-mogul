import type { CommandResult } from './commands';
import type { GameState } from './gameState';
import { moneyCents } from './money';
import type { Switch } from './settings';

export const REMINDER_KINDS = ['earnings', 'lots', 'calendar', 'comeback'] as const;
export const REMINDER_ASKS = ['waiting', 'answered'] as const;

export type ReminderKind = (typeof REMINDER_KINDS)[number];

export type ReminderSwitches = Readonly<Record<ReminderKind, Switch>>;

export type Reminders = {
  readonly ask: (typeof REMINDER_ASKS)[number];
  readonly switches: ReminderSwitches;
  readonly plannedWallMs: readonly number[];
};

export const NO_REMINDERS: Reminders = {
  ask: 'waiting',
  switches: { earnings: 'off', lots: 'off', calendar: 'off', comeback: 'off' },
  plannedWallMs: [],
};

export type ReminderCommand =
  | { readonly type: 'SetReminders'; readonly change: Partial<ReminderSwitches> }
  | { readonly type: 'PlanReminders'; readonly plannedWallMs: readonly number[] };

function changed(state: GameState, change: Partial<Reminders>): CommandResult {
  return {
    ok: true,
    cashChangeCents: moneyCents(0),
    state: { ...state, reminders: { ...state.reminders, ...change } },
  };
}

export function applySetReminders(
  state: GameState,
  change: Partial<ReminderSwitches>,
): CommandResult {
  const switches = { ...state.reminders.switches, ...change };
  return changed(state, { ask: 'answered', switches });
}

export function applyPlanReminders(
  state: GameState,
  plannedWallMs: readonly number[],
): CommandResult {
  return changed(state, { plannedWallMs });
}
