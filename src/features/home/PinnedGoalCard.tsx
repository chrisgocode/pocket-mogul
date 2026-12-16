import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { selectGoals, selectPinnedGoal } from '@/application/goalsView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { Icon } from '@/ui/Icons';
import { AppText } from '@/ui/Typography';
import { colors, spacing, minimumTouchTarget, radius, size } from '@/ui/tokens';
import { usePressedStyle } from '@/ui/pressFeedback';

import { questRow } from './questRow';

export function PinnedGoalCard() {
  const pressedStyle = usePressedStyle();
  const router = useRouter();
  const state = useGameSnapshot().state;
  const content = getContent();
  const quest = questRow(selectGoals(state, content), selectPinnedGoal(state, content));
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.goal, quest.reached && styles.ready, pressed && pressedStyle]}
      accessibilityLabel={quest.accessibilityLabel}
      onPress={() => router.push('/goals')}
    >
      <Icon name="goals" color={colors.highlight} size={size.tabIcon} />
      <View style={styles.content}>
        <AppText variant="label" numberOfLines={2}>
          {quest.title}
        </AppText>
        <AppText variant="micro" muted numberOfLines={2}>
          {quest.subtitle}
        </AppText>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  goal: {
    flexDirection: 'row',
    maxWidth: '58%',
    minHeight: minimumTouchTarget,
    flexShrink: 1,
    gap: spacing.sm,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  ready: { borderColor: colors.highlight },
  content: { flexShrink: 1 },
});
