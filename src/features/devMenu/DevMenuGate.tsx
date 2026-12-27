import { use } from 'react';

import type { DevMenuAccess } from '@/bootstrap/devTools';
import { BottomSheet } from '@/ui/BottomSheet';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';
import { useDisclosure } from '@/ui/state/useDisclosure';

import { DevMenu } from './DevMenu';

export function DevMenuGate({ access }: { access: Promise<DevMenuAccess> }) {
  const { expanded, toggle } = useDisclosure();
  if (use(access) === 'denied') return null;
  return (
    <Section
      title="Developer"
      note="TestFlight builds only. The App Store version has no dev menu."
    >
      <Card>
        <Button label="Open dev menu" variant="secondary" onPress={toggle} />
      </Card>
      <BottomSheet visible={expanded} onRequestClose={toggle}>
        <DevMenu onClose={toggle} />
      </BottomSheet>
    </Section>
  );
}
