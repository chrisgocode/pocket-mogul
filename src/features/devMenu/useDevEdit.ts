import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import type { SaveEdit } from '@/application/devMenu/saveEdits';
import { editSaveAndRestart } from '@/bootstrap/devTools';
import { useGame } from '@/features/game/GameContext';
import { useSingleFlight } from '@/ui/state/useSingleFlight';

export function useDevEdit() {
  const game = useGame();
  const router = useRouter();
  const singleFlight = useSingleFlight();
  const closeSheets = () => router.dismissTo('/home');
  return (edit: SaveEdit) =>
    void singleFlight(async () => {
      const result = await editSaveAndRestart(game, { edit, closeSheets });
      if (result.status === 'refused') Alert.alert('Nothing changed', result.reason);
    });
}
