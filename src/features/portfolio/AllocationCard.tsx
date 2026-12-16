import { StyleSheet, View } from 'react-native';

import type { Worth } from '@/application/portfolioView';
import { formatMoneyExact, moneyCents } from '@/domain/money';
import { DetailLine } from '@/ui/DetailLine';
import { radius, spacing } from '@/ui/tokens';

import { allocationParts } from './allocation';

export function AllocationCard({ worth }: { worth: Worth }) {
  return (
    <View style={styles.content}>
      {allocationParts(worth).map((part) => (
        <View style={styles.item} key={part.label}>
          <View style={[styles.key, { backgroundColor: part.color }]} />
          <View style={styles.value}>
            <DetailLine
              label={part.label}
              value={`${formatMoneyExact(part.value)} · ${part.share.toFixed(1)}%`}
            />
          </View>
        </View>
      ))}
      <DetailLine
        label="Tax liability"
        value={formatMoneyExact(moneyCents(0n - worth.taxLiabilityCents))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  key: { width: spacing.sm, height: spacing.sm, borderRadius: radius.pill },
  value: { flex: 1 },
  content: { gap: spacing.sm },
});
