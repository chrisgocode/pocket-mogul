import { Stack, useLocalSearchParams } from 'expo-router';

import { selectHelpTopic } from '@/application/help/helpView';
import { getContent } from '@/content';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

import { HelpPoints } from './HelpPoints';

export function HelpTopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = selectHelpTopic(getContent(), topicId);
  return (
    <Screen tone="profile">
      <Stack.Screen options={{ title: topic?.title ?? 'How to play' }} />
      {topic === undefined ? (
        <EmptyState title="No such topic" message="Go back to How to play." />
      ) : (
        <HelpPoints topic={topic} />
      )}
    </Screen>
  );
}
