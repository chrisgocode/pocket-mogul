import { StyleSheet, View } from 'react-native';

import type { ReturnSummaryView } from '@/application/returnSummaryView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { AppText } from '@/ui/Typography';
import { colors, spacing } from '@/ui/tokens';

function timeText({ awayLabel, creditedLabel, capReached }: ReturnSummaryView): string {
  return capReached ? `${creditedLabel} of ${awayLabel} paid` : `${awayLabel} away`;
}

export function ReturnHero({ summary }: { summary: ReturnSummaryView }) {
  const format = useMoneyFormat();
  return (
    <View style={styles.hero}>
      <AppText variant="label" muted accessibilityRole="header">
        Welcome back
      </AppText>
      <AppText
        variant="hero"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.total}
        accessibilityLabel={`Total earned, ${formatMoneyExact(summary.totalCents)}`}
      >
        {`+${format.short(summary.totalCents)}`}
      </AppText>
      <AppText muted>
        {`${timeText(summary)} · ${format.short(summary.hourlyCents)} an hour`}
      </AppText>
      {summary.adBonusCents === undefined ? null : (
        <AppText variant="heading" style={styles.total}>
          {`Doubled by ad: +${formatMoneyExact(summary.adBonusCents)}`}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm },
  total: { color: colors.gain },
});
