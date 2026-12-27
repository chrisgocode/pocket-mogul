import { selectDilemma } from '@/application/dilemmaView';
import { getContent } from '@/content';
import { PASS_CHOICE } from '@/domain/business/dilemmaRules';
import { useGameSnapshot } from '@/features/game/GameContext';

import type { BusinessAction } from './businessAction';
import { DilemmaCard } from './DilemmaCard';
import { choiceSheetText } from './dilemmaFormat';
import { DilemmaResult } from './DilemmaResult';
import { useSingleBusinessCommand } from './useBusinessCommand';

export function DilemmaSection({
  businessId,
  onReview,
}: {
  businessId: string;
  onReview: (action: BusinessAction) => void;
}) {
  const view = selectDilemma(useGameSnapshot(), getContent());
  const run = useSingleBusinessCommand();
  if (view.status === 'none' || view.business.id !== businessId) return null;
  if (view.status === 'answered') return <DilemmaResult result={view} />;
  const { business, dilemma } = view;
  const command = { type: 'AnswerDilemma', businessId, dilemmaId: dilemma.id } as const;
  return (
    <DilemmaCard
      asked={view}
      onChoose={(choice) =>
        onReview({
          kind: 'signature',
          business,
          command: { ...command, choiceId: choice.id },
          text: choiceSheetText(choice, business),
        })
      }
      onPass={() => run({ ...command, choiceId: PASS_CHOICE })}
    />
  );
}
