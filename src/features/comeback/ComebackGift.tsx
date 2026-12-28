import { StyleSheet, View } from 'react-native';

import type { ComebackView } from '@/application/comebackView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { DetailLine } from '@/ui/DetailLine';
import { Section } from '@/ui/Section';
import { AppText } from '@/ui/Typography';
import { colors, spacing } from '@/ui/tokens';

export function ComebackGift({
  comeback,
  onClaim,
}: {
  comeback: ComebackView;
  onClaim: () => void;
}) {
  const format = useMoneyFormat();
  const { daysAway, cashCents, boostPercent, boostLabel, recap } = comeback;
  return (
    <>
      <View style={styles.hero}>
        <AppText variant="label" muted accessibilityRole="header">
          Your welcome-back gift
        </AppText>
        <AppText
          variant="hero"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.cash}
          accessibilityLabel={`Gift of ${formatMoneyExact(cashCents)}`}
        >
          {`+${format.short(cashCents)}`}
        </AppText>
        <AppText variant="heading">{`+${boostPercent}% business profit for ${boostLabel}`}</AppText>
        <AppText muted>{`You were away ${daysAway} days`}</AppText>
      </View>
      <Section title="Where you left off">
        <Card>
          {recap.map(({ label, value }) => (
            <DetailLine key={label} label={label} value={value} />
          ))}
        </Card>
      </Section>
      <Button label="Claim and start boost" onPress={onClaim} />
    </>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm },
  cash: { color: colors.gain },
});
