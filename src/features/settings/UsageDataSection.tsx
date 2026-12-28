import { useGame } from '@/features/game/GameContext';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';

import { UsageSharingRow } from './UsageSharingRow';

export function UsageDataSection() {
  const { usageSharing } = useGame();
  if (usageSharing === undefined) return null;
  return (
    <Section title="Privacy">
      <Card>
        <UsageSharingRow sharing={usageSharing} />
      </Card>
    </Section>
  );
}
