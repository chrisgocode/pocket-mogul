import { selectAftermath } from '@/application/dilemmaView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

import { dayCount } from './businessFormat';

export function AftermathRow({ businessId }: { businessId: string }) {
  const view = selectAftermath(useGameSnapshot(), { businessId, content: getContent() });
  if (view === undefined) return null;
  const sign = view.profitPercent > 0 ? '+' : '';
  return (
    <ListRow
      title={`Profit ${sign}${view.profitPercent}%`}
      subtitle={view.title}
      value={`${dayCount(view.daysLeft)} left`}
    />
  );
}
