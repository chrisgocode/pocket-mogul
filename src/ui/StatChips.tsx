import { StyleSheet, View } from 'react-native';

import { AppText } from './Typography';
import { colors, radius, spacing, trendColors, type Trend } from './tokens';

export type StatChip = { label: string; value: string; trend?: Trend; accessibilityLabel?: string };

export function StatChips({ stats }: { stats: readonly StatChip[] }) {
  return (
    <View style={styles.row}>
      {stats.map((stat, index) => (
        <View
          key={stat.label}
          style={[styles.chip, index > 0 && styles.divider]}
          accessible
          accessibilityLabel={stat.accessibilityLabel ?? `${stat.label}, ${stat.value}`}
        >
          <AppText variant="label" muted numberOfLines={2} adjustsFontSizeToFit>
            {stat.label}
          </AppText>
          <AppText
            variant="number"
            numberOfLines={1}
            adjustsFontSizeToFit
            style={stat.trend === undefined ? undefined : { color: trendColors[stat.trend] }}
          >
            {stat.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  chip: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
});
