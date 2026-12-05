import type { GameCommand } from '@/domain/commands';
import { useGame } from '@/features/game/GameContext';
import { useSingleFlight } from '@/ui/state/useSingleFlight';

export function useBusinessCommand(): (command: GameCommand) => void {
  const game = useGame();
  return (command) => void game.dispatch({ id: game.createCommandId(), command });
}

export function useSingleBusinessCommand(): (command: GameCommand) => void {
  const game = useGame();
  const singleFlight = useSingleFlight();
  return (command) =>
    void singleFlight(async () => {
      await game.dispatch({ id: game.createCommandId(), command });
    });
}
