import { StyleSheet } from 'react-native';
import { AppText } from './Typography';
import { colors, radius, spacing, trendColors, type Trend } from './tokens';

export function OptionalCaption({
  text,
  trend,
}: {
  text: string | undefined;
  trend?: Trend | undefined;
}) {
  const trendStyle = trend === undefined ? undefined : { color: trendColors[trend] };
  return text === undefined ? null : (
    <AppText
      variant="caption"
      muted
      style={[
        trendStyle,
        trend !== undefined && styles.change,
        trend === 'gain' && styles.gain,
        trend === 'loss' && styles.loss,
      ]}
    >
      {text}
    </AppText>
  );
}
const styles = StyleSheet.create({
  change: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    fontWeight: '700',
  },
  gain: { backgroundColor: colors.gainSoft },
  loss: { backgroundColor: colors.lossSoft },
});
