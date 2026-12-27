import { useRouter } from 'expo-router';

import type { ShowroomRoom } from '@/application/showroomView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Tile } from '@/ui/Tile';
import { AppText } from '@/ui/Typography';

import { ShowroomArtwork } from './ShowroomArtwork';

export function RoomTile({ room }: { room: ShowroomRoom }) {
  const router = useRouter();
  const format = useMoneyFormat();
  const { category, held, pieceCount, valueCents, cover } = room;
  const counts = `${held.length} of ${pieceCount}`;
  return (
    <Tile
      accessibilityLabel={`${category.room}, ${counts} ${category.name.toLowerCase()} pieces, worth ${formatMoneyExact(valueCents)}`}
      variant={held.length === 0 ? 'open' : 'owned'}
      onPress={() =>
        router.push({ pathname: '/showroom/[categoryId]', params: { categoryId: category.id } })
      }
    >
      <ShowroomArtwork cover={cover} label={category.name} />
      <AppText variant="heading" numberOfLines={1}>
        {category.room}
      </AppText>
      <AppText variant="caption" muted numberOfLines={1}>
        {held.length === 0 ? counts : `${counts} · ${format.short(valueCents)}`}
      </AppText>
    </Tile>
  );
}
