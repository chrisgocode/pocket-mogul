import { selectComebackBoost } from '@/application/comebackView';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

export function ComebackBoostRow() {
  const boost = selectComebackBoost(useGameSnapshot());
  if (boost.status === 'none') return null;
  return (
    <ListRow
      title={`Welcome-back boost · +${boost.percent}% business profit`}
      subtitle="Runs whether the game is open or closed"
      value={`${boost.leftLabel} left`}
    />
  );
}
