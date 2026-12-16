import { View, Pressable, StyleSheet } from 'react-native';

import type { TutorialStep } from '@/domain/tutorial';
import { colors, minimumTouchTarget, radius, spacing } from '@/ui/tokens';
import { AppText } from '@/ui/Typography';

import { TUTORIAL_COPY } from './tutorialCopy';
import { useTutorial } from './useTutorial';

export function TutorialHint({ steps }: { steps: readonly TutorialStep[] }) {
  const { view, skip } = useTutorial();
  if (view.status === 'finished' || !steps.includes(view.step)) return null;
  const copy = TUTORIAL_COPY[view.step];
  const progress = `Step ${view.number} of ${view.total}`;
  return (
    <View style={styles.row}>
      <AppText variant="label" style={styles.step}>
        {view.number}/{view.total}
      </AppText>
      <View
        style={styles.copy}
        accessible
        accessibilityRole="summary"
        accessibilityLabel={`Tutorial, ${progress.toLowerCase()}, ${copy.title}. ${copy.message}`}
        accessibilityLiveRegion="polite"
      >
        <AppText variant="heading">{copy.title}</AppText>
        <AppText variant="caption" muted>
          {copy.message}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Skip tutorial"
        onPress={skip}
        style={styles.skip}
      >
        <AppText variant="label" muted>
          Skip
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', paddingVertical: spacing.xs },
  copy: { flex: 1 },
  step: {
    color: colors.highlight,
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  skip: {
    minWidth: minimumTouchTarget,
    minHeight: minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
