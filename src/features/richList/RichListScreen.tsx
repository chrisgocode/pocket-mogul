import { trophyCount } from '@/application/mogulCompanyView';
import { richListGapText, selectRichList } from '@/application/richListView';
import { getContent } from '@/content';
import { ActionSheet } from '@/features/game/ActionSheet';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useGameAction } from '@/features/game/useGameAction';
import { Card } from '@/ui/Card';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Typography';

import { buyoutCommand, buyoutSheetText } from './buyoutAction';
import { RichListRowLine } from './RichListRowLine';
import { TrophyLine } from './TrophyLine';

export function RichListScreen() {
  const content = getContent();
  const { state } = useGameSnapshot();
  const view = selectRichList(state, content);
  const { confirmation, review, close, confirm } = useGameAction(buyoutCommand);
  if (view.status === 'hidden')
    return (
      <Screen>
        <EmptyState
          title="The Rich List is not open yet"
          message="Start earning and you will be ranked against twenty moguls."
        />
      </Screen>
    );
  return (
    <Screen>
      <Card>
        <AppText variant="display">{`#${view.place} of ${view.size}`}</AppText>
        <AppText muted>{richListGapText(view)}</AppText>
        <TrophyLine trophies={trophyCount(state, content)} />
        <AppText variant="caption" muted>
          Ranked by peak net worth. Fortunes move every business day.
        </AppText>
      </Card>
      <Card>
        {view.rows.map((row) => (
          <RichListRowLine key={row.id} row={row} onBuy={review} />
        ))}
      </Card>
      <ActionSheet
        confirmation={confirmation}
        describe={buyoutSheetText}
        onConfirm={() => void confirm()}
        onCancel={close}
      />
    </Screen>
  );
}
