import { useRouter } from 'expo-router';

import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { Section } from '@/ui/Section';

export function HelpSection() {
  const router = useRouter();
  return (
    <Section title="Help">
      <Card>
        <ListRow
          title="How to play"
          subtitle="Short answers about everything in the game"
          value="›"
          accessibilityLabel="How to play"
          onPress={() => router.push('/help')}
        />
      </Card>
    </Section>
  );
}
