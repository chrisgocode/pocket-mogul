import { Stack } from 'expo-router';

import { selectPriceAlerts } from '@/application/priceAlertView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { backLinkOptions } from '@/ui/backLinkOptions';
import { Card } from '@/ui/Card';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';
import { Section } from '@/ui/Section';

import { AlertNotificationsCard } from './AlertNotificationsCard';
import { ReachedAlerts } from './ReachedAlerts';
import { WaitingAlertRow } from './WaitingAlertRow';

const BACK_OPTIONS = backLinkOptions({ href: '/markets', label: 'Markets' });

export function PriceAlertsScreen() {
  const { waiting, reached, notifications } = selectPriceAlerts(useGameSnapshot(), getContent());
  return (
    <Screen tone="markets">
      <Stack.Screen options={{ ...BACK_OPTIONS, title: 'Price alerts' }} />
      {waiting.length === 0 ? (
        <EmptyState
          title="No alerts waiting"
          message="Open a stock or coin and choose a price to be told about."
        />
      ) : (
        <Section title="Waiting" note="Each one tells you once, then goes away.">
          <Card>
            {waiting.map((line) => (
              <WaitingAlertRow key={`${line.asset.id}:${line.alert.direction}`} line={line} />
            ))}
          </Card>
        </Section>
      )}
      <ReachedAlerts reached={reached} />
      <AlertNotificationsCard notifications={notifications} />
    </Screen>
  );
}
