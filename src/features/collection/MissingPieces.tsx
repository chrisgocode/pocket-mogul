import { getContent } from '@/content';
import type { CollectionPiece } from '@/content/collectionSchema';
import { Section } from '@/ui/Section';
import { TileGrid } from '@/ui/TileGrid';

import { MissingPieceTile } from './MissingPieceTile';

const AUCTION_NOTE = 'These turn up at the auction house.';
const CALENDAR_NOTE = `${AUCTION_NOTE} Login calendar pieces come only from the calendar.`;

const comesFromCalendar = ({ id }: CollectionPiece) =>
  getContent().collection.sets.some(
    ({ access, pieceIds }) => access === 'calendar' && pieceIds.includes(id),
  );

export function MissingPieces({
  missing,
  categoryName,
}: {
  missing: readonly CollectionPiece[];
  categoryName: string;
}) {
  if (missing.length === 0) return null;
  return (
    <Section
      title="Still to find"
      note={missing.some(comesFromCalendar) ? CALENDAR_NOTE : AUCTION_NOTE}
    >
      <TileGrid>
        {missing.map((piece) => (
          <MissingPieceTile key={piece.id} piece={piece} categoryName={categoryName} />
        ))}
      </TileGrid>
    </Section>
  );
}
