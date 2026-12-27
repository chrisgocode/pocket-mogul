import { useRouter } from 'expo-router';

import { selectDownturn } from '@/application/downturnView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

import { signedPercent, timeLeft } from './downturnFormat';

export function DownturnBanner() {
  const router = useRouter();
  const view = selectDownturn(useGameSnapshot(), getContent());
  if (view.status === 'calm') return null;
  return (
    <ListRow
      variant="card"
      title={view.status === 'slump' ? 'Downturn' : 'After the downturn'}
      subtitle={`Business profit ${signedPercent(view.profitPercent)}`}
      value={timeLeft(view.endsInMs)}
      onPress={() => router.push('/businesses/downturn')}
    />
  );
}
