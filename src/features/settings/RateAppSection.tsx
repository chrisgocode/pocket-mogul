import { Linking, Platform } from 'react-native';

import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';

const APP_STORE_REVIEW_URL = 'https://apps.apple.com/app/id6832775876?action=write-review';

function openAppStoreReview(): void {
  Linking.openURL(APP_STORE_REVIEW_URL).catch(() => undefined);
}

export function RateAppSection() {
  if (Platform.OS !== 'ios') return null;
  return (
    <Section
      title="Enjoying Pocket Fortune?"
      note="A rating on the App Store helps other players find the game."
    >
      <Card>
        <Button label="Rate Pocket Fortune" variant="secondary" onPress={openAppStoreReview} />
      </Card>
    </Section>
  );
}
