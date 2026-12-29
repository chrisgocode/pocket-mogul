import { selectComeback } from '@/application/comebackView';
import { getContent } from '@/content';
import { useGame, useGameSnapshot } from '@/features/game/GameContext';

export function useComeback() {
  const game = useGame();
  const { state, notice } = useGameSnapshot();
  const claim = () =>
    void game.dispatch({ id: game.createCommandId(), command: { type: 'ClaimComeback' } });
  const comeback = notice.kind === 'none' ? selectComeback(state, getContent()) : undefined;
  return { comeback, claim };
}
