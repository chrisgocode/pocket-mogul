import { Stack } from 'expo-router';

import { selectDownturn, type DownturnOption } from '@/application/downturnView';
import { getContent } from '@/content';
import type { GameCommand } from '@/domain/commands';
import { ActionSheet } from '@/features/game/ActionSheet';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useGameAction } from '@/features/game/useGameAction';
import { backLinkOptions } from '@/ui/backLinkOptions';
import { Card } from '@/ui/Card';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Typography';

import { DownturnStats } from './DownturnStats';
import { optionSheetText, recoveringText } from './downturnFormat';
import { SlumpDetails } from './SlumpDetails';

const BACK_OPTIONS = backLinkOptions({ href: '/businesses', label: 'Businesses' });

const answerCommand = ({ answer }: DownturnOption): GameCommand => ({
  type: 'AnswerDownturn',
  answer,
});

export function DownturnScreen() {
  const view = selectDownturn(useGameSnapshot(), getContent());
  const { confirmation, review, close, confirm } = useGameAction(answerCommand);
  return (
    <Screen tone="businesses">
      <Stack.Screen options={{ ...BACK_OPTIONS, title: 'Downturn' }} />
      {view.status === 'calm' ? (
        <EmptyState title="Business as usual" message="No downturn is running." />
      ) : (
        <DownturnStats downturn={view} />
      )}
      {view.status === 'slump' ? <SlumpDetails slump={view} onChoose={review} /> : null}
      {view.status === 'recovery' ? (
        <Card>
          <AppText muted>{recoveringText(view)}</AppText>
        </Card>
      ) : null}
      <ActionSheet
        confirmation={confirmation}
        describe={optionSheetText}
        onConfirm={() => void confirm()}
        onCancel={close}
      />
    </Screen>
  );
}
