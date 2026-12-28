import { useGame } from '@/features/game/GameContext';

export function useClaimCalendarDay() {
  const game = useGame();
  return () =>
    void game.dispatch({ id: game.createCommandId(), command: { type: 'ClaimCalendarDay' } });
}
