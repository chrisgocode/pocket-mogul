import { Suspense, useMemo } from 'react';

import { devMenuAccess } from '@/bootstrap/devTools';

import { DevMenuGate } from './DevMenuGate';

export function DevMenuSection() {
  const access = useMemo(() => devMenuAccess(), []);
  return (
    <Suspense fallback={null}>
      <DevMenuGate access={access} />
    </Suspense>
  );
}
