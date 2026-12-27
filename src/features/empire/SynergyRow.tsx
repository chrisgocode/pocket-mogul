import type { EmpireSynergy } from '@/application/empireView';
import type { SynergyStatus } from '@/application/synergyView';
import { synergyEffect } from '@/features/businesses/synergyFormat';
import { ListRow } from '@/ui/ListRow';

const STATUS_TEXT: Readonly<Record<SynergyStatus, string>> = {
  active: '',
  starting: ' · starts next day',
  ending: ' · ends next day',
  locked: '',
};

export function SynergyRow({ synergy }: { synergy: EmpireSynergy }) {
  return (
    <ListRow
      title={synergy.name}
      subtitle={`${synergy.partnerName} helps ${synergy.businessName}${STATUS_TEXT[synergy.status]}`}
      value={synergyEffect(synergy)}
    />
  );
}
