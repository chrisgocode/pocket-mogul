import type { Worth } from '@/application/portfolioView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { AllocationBar } from './AllocationBar';
import { ValuationDetails } from './ValuationDetails';
import { Button } from '@/ui/Button';
import { StyleSheet, View } from 'react-native';
import { sectionColors, spacing } from '@/ui/tokens';
import { DetailLine } from '@/ui/DetailLine';
import { useDisclosure } from '@/ui/state/useDisclosure';
import { CityBanner } from '@/ui/CityBanner';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';

export function WorthCard({ worth }: { worth: Worth }) {
  const { expanded, toggle } = useDisclosure();
  const format = useMoneyFormat();
  return (
    <View style={styles.content}>
      <CityBanner title="Net worth">
        <AppText
          variant="display"
          style={styles.worth}
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLabel={`Net worth, ${formatMoneyExact(worth.netWorthCents)}`}
        >
          {format.short(worth.netWorthCents)}
        </AppText>
      </CityBanner>
      <Card>
        <AllocationBar worth={worth} />
        <DetailLine label="Cash" value={formatMoneyExact(worth.cashCents)} />
        <DetailLine
          label="Estimated and assessed tax liability"
          value={formatMoneyExact(worth.taxLiabilityCents)}
        />
        <DetailLine label="Owned assets" value={formatMoneyExact(worth.assetsCents)} />
        {expanded ? <ValuationDetails worth={worth} /> : null}
        <Button
          size="compact"
          label={expanded ? 'Hide how net worth is valued' : 'How net worth is valued'}
          variant="secondary"
          onPress={toggle}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm },
  worth: { color: sectionColors.profile },
});
