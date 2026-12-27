import { durationText } from '@/application/clockText';
import type { ChoiceView, DilemmaView } from '@/application/dilemmaView';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';
import { AppText } from '@/ui/Typography';

import { DilemmaChoiceRow } from './DilemmaChoiceRow';

export function DilemmaCard({
  asked,
  onChoose,
  onPass,
}: {
  asked: Extract<DilemmaView, { status: 'open' }>;
  onChoose: (choice: ChoiceView) => void;
  onPass: () => void;
}) {
  const { dilemma, choices, endsInMs } = asked;
  return (
    <Section
      id="dilemma"
      title="Your call"
      note={`Open for ${durationText(endsInMs)}. Nothing happens if you skip it.`}
    >
      <Card highlighted>
        <AppText variant="title" accessibilityRole="header">
          {dilemma.title}
        </AppText>
        <AppText>{dilemma.story}</AppText>
        {choices.map((choice) => (
          <DilemmaChoiceRow key={choice.id} choice={choice} onChoose={onChoose} />
        ))}
        <Button label="Leave it" variant="secondary" size="compact" onPress={onPass} />
      </Card>
    </Section>
  );
}
