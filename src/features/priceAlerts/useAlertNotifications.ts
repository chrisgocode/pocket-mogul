import { useGame } from '@/features/game/GameContext';
import { useNotice } from '@/ui/state/useNotice';

export function useAlertNotifications() {
  const game = useGame();
  const { notice, show, dismiss } = useNotice<'denied'>();
  const turnOn = async () => {
    const outcome = await game.alertNotifications.turnOn();
    if (outcome === 'denied') show('denied');
  };
  const change = (on: boolean) => {
    dismiss();
    void (on ? turnOn() : game.alertNotifications.turnOff());
  };
  return { refused: notice === 'denied', change };
}
