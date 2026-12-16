import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, highlightWidth, radius, spacing } from './tokens';

export function Card({
  children,
  style,
  highlighted = false,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: ViewStyle;
  highlighted?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.card, highlighted && styles.highlighted, style]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  highlighted: { borderWidth: highlightWidth, borderColor: colors.highlight },
});
