import type { EmpireView } from '@/application/empireView';
import { StatChips } from '@/ui/StatChips';

export function EmpireStats({ empire }: { empire: EmpireView }) {
  const { runningCount, linkCount, companies } = empire;
  const ready = companies.filter((company) => company.status === 'ready').length;
  const listed = companies.filter((company) => company.status === 'public').length;
  return (
    <StatChips
      stats={[
        {
          label: 'Synergies',
          value: `${runningCount} of ${linkCount}`,
          accessibilityLabel: `${runningCount} of ${linkCount} synergies running`,
        },
        { label: 'IPO ready', value: String(ready) },
        { label: 'Public', value: String(listed) },
      ]}
    />
  );
}
