import type { DownturnOption, SlumpView } from '@/application/downturnView';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';
import { AppText } from '@/ui/Typography';

import { answeredText } from './downturnFormat';
import { DownturnOptionRow } from './DownturnOptionRow';

export function SlumpDetails({
  slump,
  onChoose,
}: {
  slump: SlumpView;
  onChoose: (option: DownturnOption) => void;
}) {
  return (
    <>
      <Card>
        <AppText variant="heading">{slump.title}</AppText>
        <AppText muted>{slump.story}</AppText>
      </Card>
      <Section title={slump.answer === 'none' ? 'What will you do?' : 'Your answer'}>
        <Card>
          <AppText muted>{answeredText(slump)}</AppText>
          {slump.options.map((option) => (
            <DownturnOptionRow key={option.answer} option={option} onChoose={onChoose} />
          ))}
        </Card>
      </Section>
    </>
  );
}
