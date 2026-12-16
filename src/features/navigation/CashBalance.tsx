import { StyleSheet, View } from 'react-native';

import { selectCashCents } from '@/application/cashView';
import { selectCashFlow } from '@/application/cashFlowView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Icon } from '@/ui/Icons';
import { AppText } from '@/ui/Typography';
import { colors, radius, size, spacing } from '@/ui/tokens';

function useBalance() {
  const snapshot = useGameSnapshot();
  const content = getContent();
  const format = useMoneyFormat();
  const cashCents = selectCashCents(snapshot, content);
  const flowCents = selectCashFlow(snapshot, content).netCents;

  return { cashCents, flowCents, format };
}
export function CashBalance({ featured }: { featured: boolean }) {
  const { cashCents, flowCents, format } = useBalance();
  return (
    <View style={featured ? styles.featured : styles.compact}>
      <View
        style={featured ? styles.stack : styles.amount}
        accessible
        accessibilityLabel={`Cash ${format.money(cashCents)}`}
      >
        {featured ? (
          <AppText variant="label" muted>
            Cash balance
          </AppText>
        ) : (
          <Icon name="coin" color={colors.highlight} size={size.iconMedium} />
        )}
        <AppText
          variant={featured ? 'balance' : 'title'}
          style={styles.cash}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {featured ? format.money(cashCents) : format.short(cashCents)}
        </AppText>
      </View>
      <AppText
        variant="number"
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityLabel={`Net cash flow ${format.rate(flowCents)}`}
        style={[flowCents < 0n ? styles.loss : styles.gain, featured && styles.flow]}
      >
        {format.shortRate(flowCents)}
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  featured: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  compact: { flexShrink: 1, maxWidth: '54%', alignItems: 'flex-end' },
  stack: { alignItems: 'center' },
  amount: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  cash: { flexShrink: 1, color: colors.highlight },
  flow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
  },
  gain: { color: colors.gain },
  loss: { color: colors.loss },
});
