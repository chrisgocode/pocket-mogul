import { selectCollection } from '@/application/collectionView';
import type { ShowroomRoom } from '@/application/showroomView';
import { getContent } from '@/content';
import { ActionSheet } from '@/features/game/ActionSheet';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useGameAction } from '@/features/game/useGameAction';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Section } from '@/ui/Section';
import { StatPair } from '@/ui/StatPair';

import { collectionActionCommand, collectionActionSheetText } from './collectionAction';
import { MissingPieces } from './MissingPieces';
import { OwnedPieceCard } from './OwnedPieceCard';
import { useShowpiece } from './useShowpiece';

export function RoomDetails({ room }: { room: ShowroomRoom }) {
  const { saleReturnPercent } = selectCollection(useGameSnapshot(), getContent());
  const { confirmation, review, close, confirm } = useGameAction(collectionActionCommand);
  const format = useMoneyFormat();
  const show = useShowpiece();
  const { category, held, missing, pieceCount, valueCents } = room;
  return (
    <>
      <StatPair
        left={{ label: 'Value', value: format.short(valueCents) }}
        right={{ label: 'Pieces', value: `${held.length} of ${pieceCount}` }}
      />
      {held.length === 0 ? null : (
        <Section
          title="Yours"
          note={`${category.valueNote} · selling pays ${saleReturnPercent}% of appraised value`}
        >
          {held.map((owned) => (
            <OwnedPieceCard
              key={owned.piece.id}
              owned={owned}
              onSell={() => review({ kind: 'sell', owned, saleReturnPercent })}
              onShow={show}
            />
          ))}
        </Section>
      )}
      <MissingPieces missing={missing} categoryName={category.name} />
      <ActionSheet
        confirmation={confirmation}
        taxCommand={collectionActionCommand}
        describe={collectionActionSheetText}
        onConfirm={() => void confirm()}
        onCancel={close}
      />
    </>
  );
}
