import { useRouter } from 'expo-router';

import { selectPriceAlerts } from '@/application/priceAlertView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

import { alertCount } from './alertFormat';

export function PriceAlertsLink() {
  const router = useRouter();
  const { waiting } = selectPriceAlerts(useGameSnapshot(), getContent());
  return (
    <ListRow
      variant="card"
      title="Price alerts"
      subtitle={
        waiting.length === 0
          ? 'Be told when a price gets where you want it'
          : `${alertCount(waiting.length)} waiting`
      }
      value="→"
      onPress={() => router.push('/markets/alerts')}
    />
  );
}
