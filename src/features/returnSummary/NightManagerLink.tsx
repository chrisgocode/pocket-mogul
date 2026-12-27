import { useRouter } from 'expo-router';

import { durationText } from '@/application/clockText';
import { getContent } from '@/content';
import { holdsEntitlement } from '@/domain/entitlements';
import { useGame, useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

export function NightManagerLink({ onLeave }: { onLeave: () => void }) {
  const router = useRouter();
  const { storefront } = useGame();
  const { state } = useGameSnapshot();
  if (storefront.status !== 'open' || holdsEntitlement(state, 'nightManager')) return null;
  const longest = durationText(getContent().purchases.nightManagerOfflineCapMs);
  return (
    <ListRow
      title="Night manager"
      subtitle={`Pays for up to ${longest} away`}
      value="→"
      onPress={() => {
        onLeave();
        router.push('/store');
      }}
    />
  );
}
