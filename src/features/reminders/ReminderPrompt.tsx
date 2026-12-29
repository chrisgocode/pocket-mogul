import { REMINDER_KINDS } from '@/domain/reminders';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';

import { NotificationsBlocked } from './NotificationsBlocked';
import { useReminders } from './useReminders';

export function ReminderPrompt() {
  const { ask, refused, turnOn, decline } = useReminders();
  if (ask === 'answered') return null;
  return (
    <Card>
      <AppText variant="heading">Know when your earnings are full?</AppText>
      <AppText muted>
        We can remind you about full earnings, rare lots and rewards. One a day at most, and you can
        change it in Settings.
      </AppText>
      {refused ? (
        <NotificationsBlocked />
      ) : (
        <Button
          label="Turn on reminders"
          variant="secondary"
          onPress={() => turnOn(REMINDER_KINDS)}
        />
      )}
      <Button label="Not now" variant="secondary" onPress={decline} />
    </Card>
  );
}
