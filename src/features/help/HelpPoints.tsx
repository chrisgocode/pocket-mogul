import { StyleSheet, View } from 'react-native';

import type { HelpTopic } from '@/application/help/helpTopic';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';
import { colors, radius, spacing } from '@/ui/tokens';

export function HelpPoints({ topic }: { topic: HelpTopic }) {
  return (
    <Card>
      <AppText variant="heading">{topic.summary}</AppText>
      {topic.points.map((point) => (
        <View key={point} style={styles.point}>
          <View style={styles.dot} />
          <AppText style={styles.text}>{point}</AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  point: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.xs },
  dot: {
    width: spacing.sm,
    height: spacing.sm,
    marginTop: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  text: { flex: 1 },
});
