import { useSyncExternalStore } from 'react';

import type { UsageSharing } from '@/application/usageSharing';
import { SwitchRow } from '@/ui/SwitchRow';

export function UsageSharingRow({ sharing }: { sharing: UsageSharing }) {
  const status = useSyncExternalStore(sharing.subscribe, sharing.getSnapshot);
  return (
    <SwitchRow
      title="Share usage data"
      note="Helps improve the game. Sends your progress and store visits under a random ID, without your name or contact details."
      value={status === 'on'}
      onChange={(on) => void sharing.choose(on ? 'on' : 'off')}
    />
  );
}
