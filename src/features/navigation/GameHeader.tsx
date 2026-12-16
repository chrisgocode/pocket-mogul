import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PinnedGoalCard } from '@/features/home/PinnedGoalCard';
import { colors, spacing } from '@/ui/tokens';
import { CashBalance } from './CashBalance';
import { HudRank } from './HudRank';

export function GameHeader({ earn }: { earn: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.safe, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <HudRank />
        {earn ? <PinnedGoalCard /> : <CashBalance featured={false} />}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background },
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
