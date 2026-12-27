import { selectCollection } from '@/application/collectionView';
import { selectShowroom } from '@/application/showroomView';
import { getContent } from '@/content';
import { AdRewardButton } from '@/features/adRewards/AdRewardButton';
import { ActionSheet } from '@/features/game/ActionSheet';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useGameAction } from '@/features/game/useGameAction';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Screen } from '@/ui/Screen';
import { Section } from '@/ui/Section';
import { StatPair } from '@/ui/StatPair';

import { AuctionLotCard } from './AuctionLotCard';
import { collectionActionCommand, collectionActionSheetText } from './collectionAction';
import { auctionNote, showroomNote } from './collectionFormat';
import { SetsSection } from './SetsSection';
import { ShowroomSection } from './ShowroomSection';

export function CollectionScreen() {
  const snapshot = useGameSnapshot();
  const view = selectCollection(snapshot, getContent());
  const rooms = selectShowroom(snapshot, getContent());
  const format = useMoneyFormat();
  const { confirmation, review, close, confirm } = useGameAction(collectionActionCommand);
  return (
    <Screen tone="profile">
      <StatPair
        left={{ label: 'Collection value', value: format.short(view.valueCents) }}
        right={{ label: 'Pieces', value: `${view.pieces.length} of ${view.pieceCount}` }}
      />
      <ShowroomSection rooms={rooms} note={showroomNote(view)} />
      <Section title="Auction house" note={auctionNote(view)}>
        {view.lots.map((lot) => (
          <AuctionLotCard key={lot.piece.id} lot={lot} onBuy={() => review({ kind: 'buy', lot })} />
        ))}
        <AdRewardButton
          offer={{ kind: 'redraw_lots' }}
          name="Auction house"
          reward="redraw the lots"
        />
      </Section>
      <SetsSection sets={view.sets} />
      <ActionSheet
        confirmation={confirmation}
        taxCommand={collectionActionCommand}
        describe={collectionActionSheetText}
        onConfirm={() => void confirm()}
        onCancel={close}
      />
    </Screen>
  );
}
