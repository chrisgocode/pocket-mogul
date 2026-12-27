import { Linking } from 'react-native';

import type { AlertNotifications } from '@/domain/priceAlertRules';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { SwitchRow } from '@/ui/SwitchRow';
import { AppText } from '@/ui/Typography';

import { useAlertNotifications } from './useAlertNotifications';

const openPhoneSettings = () => void Linking.openSettings().catch(() => undefined);

export function AlertNotificationsCard({ notifications }: { notifications: AlertNotifications }) {
  const { refused, change } = useAlertNotifications();
  return (
    <Card>
      <SwitchRow
        title="Notifications"
        note="Also tell me on my phone while the app is closed, for as long as the market runs without me."
        value={notifications === 'on'}
        onChange={change}
      />
      {refused ? (
        <>
          <AppText accessibilityRole="alert" muted>
            Your phone is blocking notifications from Pocket Fortune. Allow them in its settings,
            then try again.
          </AppText>
          <Button label="Open settings" variant="secondary" onPress={openPhoneSettings} />
        </>
      ) : null}
    </Card>
  );
}
