import { durationText } from '@/application/clockText';
import type { RecoveryView, SlumpView } from '@/application/downturnView';
import { StatChips } from '@/ui/StatChips';

import { signedPercent } from './downturnFormat';

export function DownturnStats({ downturn }: { downturn: SlumpView | RecoveryView }) {
  const { profitPercent, endsInMs } = downturn;
  return (
    <StatChips
      stats={[
        {
          label: 'Business profit',
          value: signedPercent(profitPercent),
          trend: profitPercent < 0 ? 'loss' : 'gain',
        },
        { label: 'Passes in', value: durationText(endsInMs) },
      ]}
    />
  );
}
