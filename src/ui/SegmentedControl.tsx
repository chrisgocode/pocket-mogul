import { Pressable, StyleSheet, View } from 'react-native';

import { useAccent } from './Accent';
import { AppText } from './Typography';
import { colors, minimumTouchTarget, radius, spacing } from './tokens';

export type SegmentOption<Segment extends string> = { value: Segment; label: string };

export function SegmentedControl<Segment extends string>({
  options,
  selected,
  onSelect,
}: {
  options: readonly SegmentOption<Segment>[];
  selected: Segment;
  onSelect: (segment: Segment) => void;
}) {
  const accent = useAccent();
  return (
    <View style={styles.segments} accessibilityRole="tablist">
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.value)}
            style={styles.segment}
          >
            <View style={[styles.chip, isSelected && { backgroundColor: accent }]}>
              <AppText
                variant="label"
                numberOfLines={2}
                adjustsFontSizeToFit
                style={isSelected ? styles.selectedLabel : styles.label}
              >
                {option.label}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segments: {
    flexDirection: 'row',
    padding: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  segment: { flex: 1, minHeight: minimumTouchTarget, justifyContent: 'center' },
  chip: {
    flex: 1,
    minHeight: minimumTouchTarget,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: colors.textMuted, textAlign: 'center' },
  selectedLabel: { color: colors.textOnAccent, textAlign: 'center' },
});
