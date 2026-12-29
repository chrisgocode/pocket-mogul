import { Linking } from 'react-native';

import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Typography';

const openPhoneSettings = () => void Linking.openSettings().catch(() => undefined);

export function NotificationsBlocked() {
  return (
    <>
      <AppText accessibilityRole="alert" muted>
        Your phone is blocking notifications from Pocket Fortune. Allow them in its settings, then
        try again.
      </AppText>
      <Button label="Open settings" variant="secondary" onPress={openPhoneSettings} />
    </>
  );
}
