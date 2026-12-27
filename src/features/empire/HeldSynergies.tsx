import type { EmpireSynergy } from '@/application/empireView';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';

import { SynergyRow } from './SynergyRow';

export function HeldSynergies({ synergies }: { synergies: readonly EmpireSynergy[] }) {
  if (synergies.length === 0) return null;
  return (
    <Section title="Working together" note="Bonuses between businesses you own.">
      <Card>
        {synergies.map((synergy) => (
          <SynergyRow key={synergy.id} synergy={synergy} />
        ))}
      </Card>
    </Section>
  );
}
