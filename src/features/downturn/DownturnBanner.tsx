import { useRouter } from 'expo-router';

import { climatePercentAt, selectDownturn } from '@/application/downturnView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

import { signedPercent, timeLeft } from './downturnFormat';

export function DownturnBanner({ businessId }: { businessId?: string }) {
  const router = useRouter();
  const snapshot = useGameSnapshot();
  const view = selectDownturn(snapshot, getContent());
  if (view.status === 'calm') return null;
  const profitPercent = climatePercentAt(snapshot, businessId) ?? view.profitPercent;
  return (
    <ListRow
      variant="card"
      title={view.status === 'slump' ? 'Downturn' : 'After the downturn'}
      subtitle={`Business profit ${signedPercent(profitPercent)}`}
      value={timeLeft(view.endsInMs)}
      onPress={() => router.push('/businesses/downturn')}
    />
  );
}
