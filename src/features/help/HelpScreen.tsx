import { useRouter } from 'expo-router';

import { selectHelp } from '@/application/help/helpView';
import { getContent } from '@/content';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { Screen } from '@/ui/Screen';
import { Section } from '@/ui/Section';

export function HelpScreen() {
  const router = useRouter();
  return (
    <Screen tone="profile">
      {selectHelp(getContent()).map(({ title, topics }) => (
        <Section key={title} title={title}>
          <Card>
            {topics.map((topic) => (
              <ListRow
                key={topic.id}
                title={topic.title}
                subtitle={topic.summary}
                value="›"
                accessibilityLabel={`${topic.title}, ${topic.summary}`}
                onPress={() =>
                  router.push({ pathname: '/help/[topicId]', params: { topicId: topic.id } })
                }
              />
            ))}
          </Card>
        </Section>
      ))}
    </Screen>
  );
}
