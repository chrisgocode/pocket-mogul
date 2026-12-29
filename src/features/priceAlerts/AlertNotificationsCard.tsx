import type { AlertNotifications } from '@/domain/priceAlertRules';
import { NotificationsBlocked } from '@/features/reminders/NotificationsBlocked';
import { Card } from '@/ui/Card';
import { SwitchRow } from '@/ui/SwitchRow';

import { useAlertNotifications } from './useAlertNotifications';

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
      {refused ? <NotificationsBlocked /> : null}
    </Card>
  );
}
