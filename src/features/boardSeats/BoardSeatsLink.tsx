import { useRouter } from 'expo-router';

import { selectBoardSeats } from '@/application/boardSeatView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { ListRow } from '@/ui/ListRow';

export function BoardSeatsLink() {
  const router = useRouter();
  const format = useMoneyFormat();
  const { held, perHourCents } = selectBoardSeats(useGameSnapshot(), getContent());
  const seats = held.length === 1 ? '1 seat held' : `${held.length} seats held`;
  return (
    <ListRow
      variant="card"
      title="Board seats"
      subtitle={held.length === 0 ? 'Own enough of a company to earn a salary' : seats}
      value={held.length === 0 ? '→' : `${format.short(perHourCents)}/hr`}
      onPress={() => router.push('/markets/board')}
    />
  );
}
