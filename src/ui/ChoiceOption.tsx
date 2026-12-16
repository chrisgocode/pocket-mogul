import { Pressable, StyleSheet } from 'react-native';

import { useAccent } from './Accent';
import { AppText } from './Typography';
import { colors, minimumTouchTarget, radius, spacing } from './tokens';

export function ChoiceOption({
  label,
  accessibilityLabel,
  selected,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  selected: boolean;
  onPress: () => void;
}) {
  const accent = useAccent();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.choice, selected && { backgroundColor: accent }]}
    >
      <AppText
        variant="label"
        numberOfLines={2}
        adjustsFontSizeToFit
        style={[styles.label, selected && styles.labelSelected]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexGrow: 1,
    minHeight: minimumTouchTarget,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },

  label: { textAlign: 'center', color: colors.textMuted },
  labelSelected: { color: colors.textOnAccent },
});
