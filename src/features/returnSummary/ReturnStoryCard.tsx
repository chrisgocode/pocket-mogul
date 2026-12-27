import type { ReturnStory } from '@/application/returnStories';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';

export function ReturnStoryCard({ story }: { story: ReturnStory | undefined }) {
  if (story === undefined) return null;
  return (
    <Card>
      <AppText variant="label" muted>
        While you were away
      </AppText>
      <AppText variant="heading">{story.title}</AppText>
      <AppText muted>{`${story.detail}.`}</AppText>
    </Card>
  );
}
