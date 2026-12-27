import { StyleSheet } from 'react-native';

import type { DividendIncomeView } from '@/application/dividendIncomeView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { payoutTiming } from '@/features/markets/marketFormat';
import { Card } from '@/ui/Card';
import { DetailLine } from '@/ui/DetailLine';
import { AppText } from '@/ui/Typography';
import { colors } from '@/ui/tokens';

export function DividendHero({ income }: { income: DividendIncomeView }) {
  const format = useMoneyFormat();
  return (
    <Card>
      <AppText variant="label" muted>
        Every market hour
      </AppText>
      <AppText
        variant="hero"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={income.perHourCents > 0n ? styles.earning : undefined}
        accessibilityLabel={`Estimated dividends, ${formatMoneyExact(income.perHourCents)} an hour`}
      >
        {format.short(income.perHourCents)}
      </AppText>
      <DetailLine
        label="Next payout"
        value={`${formatMoneyExact(income.pendingCents)} ${payoutTiming(income.nextPayoutInMs)}`}
      />
      <DetailLine label="Paid so far" value={formatMoneyExact(income.lifetimeCents)} />
    </Card>
  );
}

const styles = StyleSheet.create({ earning: { color: colors.gain } });
