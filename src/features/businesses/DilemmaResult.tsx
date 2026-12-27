import type { DilemmaView } from '@/application/dilemmaView';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';
import { AppText } from '@/ui/Typography';

import { resultText } from './dilemmaFormat';

export function DilemmaResult({
  result,
}: {
  result: Extract<DilemmaView, { status: 'answered' }>;
}) {
  const { dilemma, story, effect, treasuryChangeCents } = result;
  return (
    <Section id="dilemma" title="Your call" note={dilemma.title}>
      <Card>
        <AppText variant="heading">{story}</AppText>
        <AppText variant="caption" muted>
          {resultText({ ...effect, treasuryChangeCents })}
        </AppText>
      </Card>
    </Section>
  );
}
