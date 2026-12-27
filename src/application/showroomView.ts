import type { Content } from '@/content';
import { moneyCents, type MoneyCents } from '@/domain/money';
import { sortedBy } from '@/domain/sortedBy';

import { countedPieceIds } from './collectionSetsView';
import { selectCollection, type OwnedPiece } from './collectionView';
import type { GameSnapshot } from './game';

type Category = Content['collection']['categories'][number];
type Piece = Content['collection']['pieces'][number];

export type ShowroomCover = {
  readonly pieceId: string;
  readonly status: 'held' | 'missing';
};

export type ShowroomRoom = {
  readonly category: Category;
  readonly valueCents: MoneyCents;
  readonly pieceCount: number;
  readonly held: readonly OwnedPiece[];
  readonly missing: readonly Piece[];
  readonly cover: ShowroomCover | undefined;
};

function coverOf(
  held: readonly OwnedPiece[],
  missing: readonly Piece[],
): ShowroomCover | undefined {
  const best = held.find((owned) => owned.display === 'on_show') ?? held[0];
  if (best !== undefined) return { pieceId: best.piece.id, status: 'held' };
  const [wanted] = missing;
  return wanted === undefined ? undefined : { pieceId: wanted.id, status: 'missing' };
}

export function selectShowroom(snapshot: GameSnapshot, content: Content): ShowroomRoom[] {
  const { pieces } = selectCollection(snapshot, content);
  const counted = countedPieceIds(snapshot.state, content);
  return content.collection.categories.map((category) => {
    const held = sortedBy(
      pieces.filter((owned) => owned.piece.category === category.id),
      (owned, other) => owned.valueCents > other.valueCents,
    );
    const missing = content.collection.pieces.filter(
      (piece) =>
        piece.category === category.id &&
        counted.includes(piece.id) &&
        !held.some((owned) => owned.piece.id === piece.id),
    );
    return {
      category,
      valueCents: moneyCents(held.reduce<bigint>((total, owned) => total + owned.valueCents, 0n)),
      pieceCount: held.length + missing.length,
      held,
      missing,
      cover: coverOf(held, missing),
    };
  });
}
