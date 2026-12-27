import type { SaveEdit } from '@/application/devMenu/saveEdits';
import { editSaveAndRestart } from '@/bootstrap/devTools';
import { useGame } from '@/features/game/GameContext';
import { useNotice } from '@/ui/state/useNotice';
import { useSingleFlight } from '@/ui/state/useSingleFlight';

export function useDevEdit() {
  const game = useGame();
  const singleFlight = useSingleFlight();
  const { notice, show, dismiss } = useNotice<string>();
  const run = (edit: SaveEdit) =>
    void singleFlight(async () => {
      dismiss();
      const result = await editSaveAndRestart(game, edit);
      if (result.status === 'refused') show(result.reason);
    });
  return { refusal: notice, run };
}
