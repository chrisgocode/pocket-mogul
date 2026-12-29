import type { ReminderKind } from '@/domain/reminders';
import { useGame, useGameSnapshot } from '@/features/game/GameContext';
import { useNotice } from '@/ui/state/useNotice';

export function useReminders() {
  const game = useGame();
  const { ask, switches } = useGameSnapshot().state.reminders;
  const { notice, show, dismiss } = useNotice<'denied'>();
  const turnOn = async (kinds: readonly ReminderKind[]) => {
    dismiss();
    if ((await game.reminders.turnOn(kinds)) === 'denied') show('denied');
  };
  return {
    ask,
    switches,
    refused: notice === 'denied',
    turnOn: (kinds: readonly ReminderKind[]) => void turnOn(kinds),
    turnOff: (kind: ReminderKind) => {
      dismiss();
      void game.reminders.turnOff(kind);
    },
    decline: () => void game.reminders.decline(),
  };
}
