import { selectHomeAttention } from '@/application/homeAttention';
import { selectHomeGrowth } from '@/application/homeGrowth';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { AttentionRow } from '@/features/home/AttentionRow';
import { GrowthAction } from '@/features/home/GrowthAction';
import { Section } from '@/ui/Section';

export function ReturnNextStep({ onLeave }: { onLeave: () => void }) {
  const snapshot = useGameSnapshot();
  const content = getContent();
  const attention = selectHomeAttention(snapshot, content)[0];
  const growth = selectHomeGrowth(snapshot, content);
  if (attention === undefined && growth === undefined) return null;
  return (
    <Section title="Next step">
      {attention === undefined ? (
        <GrowthAction growth={growth} onLeave={onLeave} />
      ) : (
        <AttentionRow item={attention} onLeave={onLeave} />
      )}
    </Section>
  );
}
