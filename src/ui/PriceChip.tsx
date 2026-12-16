import { StyleSheet, View } from 'react-native';

import { useAccent } from './Accent';
import { Icon, type IconName } from './Icons';
import { AppText } from './Typography';
import { colors, radius, size, spacing } from './tokens';

export function PriceChip({
  label,
  icon,
  tone = 'muted',
  accessibilityLabel,
}: {
  label: string;
  accessibilityLabel?: string;
  icon?: IconName | undefined;
  tone?: 'accent' | 'muted';
}) {
  const accent = useAccent();
  const filled = tone === 'accent';
  const ink = filled ? colors.textOnAccent : colors.textMuted;
  return (
    <View
      style={[styles.chip, filled && { backgroundColor: accent }]}
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
    >
      {icon === undefined ? null : <Icon name={icon} color={ink} size={size.iconSmall} />}
      <AppText
        variant="label"
        numberOfLines={2}
        adjustsFontSizeToFit
        style={[styles.label, { color: ink }]}
      >
        {label}
      </AppText>
    </View>
  );
}

const CHIP_HEIGHT = 32;

const styles = StyleSheet.create({
  label: { flexShrink: 1, textAlign: 'center' },
  chip: {
    minHeight: CHIP_HEIGHT,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
});
