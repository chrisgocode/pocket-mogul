import type { EmpireSynergy } from '@/application/empireView';
import { Card } from '@/ui/Card';
import { Disclosure } from '@/ui/Disclosure';

import { SynergyRow } from './SynergyRow';

export function LaterSynergies({ synergies }: { synergies: readonly EmpireSynergy[] }) {
  if (synergies.length === 0) return null;
  return (
    <Disclosure title={`Two businesses away · ${synergies.length}`}>
      <Card>
        {synergies.map((synergy) => (
          <SynergyRow key={synergy.id} synergy={synergy} />
        ))}
      </Card>
    </Disclosure>
  );
}
