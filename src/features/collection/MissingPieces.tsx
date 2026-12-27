import type { CollectionPiece } from '@/content/collectionSchema';
import { Section } from '@/ui/Section';
import { TileGrid } from '@/ui/TileGrid';

import { MissingPieceTile } from './MissingPieceTile';

export function MissingPieces({
  missing,
  categoryName,
}: {
  missing: readonly CollectionPiece[];
  categoryName: string;
}) {
  if (missing.length === 0) return null;
  return (
    <Section title="Still to find" note="These turn up at the auction house.">
      <TileGrid>
        {missing.map((piece) => (
          <MissingPieceTile key={piece.id} piece={piece} categoryName={categoryName} />
        ))}
      </TileGrid>
    </Section>
  );
}
