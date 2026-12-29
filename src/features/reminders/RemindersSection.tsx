import type { ReminderKind } from '@/domain/reminders';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';
import { SwitchRow } from '@/ui/SwitchRow';

import { NotificationsBlocked } from './NotificationsBlocked';
import { useReminders } from './useReminders';

const ROWS: readonly { kind: ReminderKind; title: string; note: string }[] = [
  {
    kind: 'earnings',
    title: 'Earnings are full',
    note: 'When your businesses stop earning until you return.',
  },
  {
    kind: 'lots',
    title: 'Rare lots',
    note: 'When a rare piece you can afford is up for auction.',
  },
  { kind: 'calendar', title: 'Login calendar', note: "When the next day's reward is ready." },
  { kind: 'comeback', title: 'Welcome-back gifts', note: 'When a gift is waiting after a break.' },
];

export function RemindersSection() {
  const { switches, refused, turnOn, turnOff } = useReminders();
  return (
    <Section title="Reminders" note="One a day at most, between 9 am and 9 pm.">
      <Card>
        {ROWS.map(({ kind, title, note }) => (
          <SwitchRow
            key={kind}
            title={title}
            note={note}
            value={switches[kind] === 'on'}
            onChange={(on) => (on ? turnOn([kind]) : turnOff(kind))}
          />
        ))}
        {refused ? <NotificationsBlocked /> : null}
      </Card>
    </Section>
  );
}
