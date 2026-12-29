import type { CalendarRewardView } from '@/application/loginCalendarView';
import { CollectibleArtwork } from '@/features/collection/CollectibleArtwork';
import { ListRow } from '@/ui/ListRow';

export function CalendarPiece({
  piece,
}: {
  piece: Extract<CalendarRewardView, { kind: 'piece' }>;
}) {
  const { pieceId, categoryName, name, note } = piece;
  return (
    <ListRow
      leading={
        <CollectibleArtwork pieceId={pieceId} categoryName={categoryName} size="thumbnail" />
      }
      title={name}
      subtitle={note}
    />
  );
}
