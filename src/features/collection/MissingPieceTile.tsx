import type { CollectionPiece } from '@/content/collectionSchema';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Tile } from '@/ui/Tile';
import { AppText } from '@/ui/Typography';

import { RARITY_NAMES } from './collectionFormat';
import { ShowroomArtwork } from './ShowroomArtwork';

export function MissingPieceTile({
  piece,
  categoryName,
}: {
  piece: CollectionPiece;
  categoryName: string;
}) {
  const format = useMoneyFormat();
  const kind = `${RARITY_NAMES[piece.rarity]} · about ${format.short(piece.price)}`;
  return (
    <Tile variant="open" accessibilityLabel={`${piece.name}, not in your collection, ${kind}`}>
      <ShowroomArtwork cover={{ pieceId: piece.id, status: 'missing' }} label={categoryName} />
      <AppText variant="heading" muted numberOfLines={1}>
        {piece.name}
      </AppText>
      <AppText variant="caption" muted numberOfLines={1}>
        {kind}
      </AppText>
    </Tile>
  );
}
