import { ScrollView, StyleSheet, View } from 'react-native';

import { TUTORIAL_STEPS } from '@/domain/tutorial';
import { CashBalance } from '@/features/navigation/CashBalance';
import { TutorialHint } from '@/features/tutorial/TutorialHint';
import { AccentProvider } from '@/ui/Accent';
import { Skyline } from '@/ui/Skyline';
import { useSegment } from '@/ui/state/useSegment';
import { colors, spacing } from '@/ui/tokens';

import { EarnLeftRail } from './EarnLeftRail';
import { EarnRightRail } from './EarnRightRail';
import { EarnSheets } from './EarnSheets';
import type { EarnSheetName } from './earnSheet';
import { TapEarnings } from './TapEarnings';
import { WalletUpgrade } from './WalletUpgrade';

export function HomeScreen() {
  const sheet = useSegment<EarnSheetName>('none');
  return (
    <AccentProvider tone="earn">
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        bounces={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.scene}>
          <Skyline />
          <CashBalance featured />
          <View style={styles.stage}>
            <EarnLeftRail onOpen={sheet.select} />
            <TapEarnings />
            <EarnRightRail onOpen={sheet.select} />
          </View>
        </View>
        <View style={styles.controls}>
          <TutorialHint steps={TUTORIAL_STEPS} />
          <WalletUpgrade />
        </View>
      </ScrollView>
      <EarnSheets open={sheet.selected} onClose={() => sheet.select('none')} />
    </AccentProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
  scene: { flexGrow: 1 },
  controls: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  stage: {
    flexGrow: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
