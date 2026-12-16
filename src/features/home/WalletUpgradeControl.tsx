import { StyleSheet, View } from 'react-native';

import type { AvailableWalletUpgrade, WalletUpgradeView } from '@/application/walletUpgradeView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';
import { ProgressBar } from '@/ui/ProgressBar';
import { spacing } from '@/ui/tokens';

import { WalletMaxed } from './WalletMaxed';

const PERCENT = 100n;
function savedFraction(upgrade: AvailableWalletUpgrade) {
  const saved = upgrade.priceCents - upgrade.shortfallCents;
  return Number((saved * PERCENT) / upgrade.priceCents) / Number(PERCENT);
}

function spokenPrice(upgrade: AvailableWalletUpgrade): string {
  return upgrade.affordable
    ? `Upgrade · ${formatMoneyExact(upgrade.priceCents)}`
    : `Need ${formatMoneyExact(upgrade.shortfallCents)} more`;
}

export function WalletUpgradeControl({
  upgrade,
  highlighted,
  onBuy,
}: {
  upgrade: WalletUpgradeView;
  highlighted: boolean;
  onBuy: (upgrade: AvailableWalletUpgrade) => void;
}) {
  const format = useMoneyFormat();
  const current = formatMoneyExact(upgrade.payoutCents);
  if (upgrade.status === 'max')
    return <WalletMaxed level={upgrade.level} payoutCents={upgrade.payoutCents} />;
  const next = formatMoneyExact(upgrade.nextPayoutCents);
  return (
    <Card highlighted={highlighted}>
      <View style={styles.dock}>
        <View style={styles.text}>
          <AppText variant="heading">Wallet Lv {upgrade.level + 1}</AppText>
          <AppText variant="label" muted>
            +{format.short(upgrade.nextPayoutCents)} / tap
          </AppText>
        </View>
        <View style={styles.price}>
          <Button
            icon="upgrade"
            label={`Upgrade · ${format.short(upgrade.priceCents)}`}
            accessibilityLabel={`Upgrade wallet, ${current} to ${next} per tap, ${spokenPrice(upgrade)}`}
            onPress={() => onBuy(upgrade)}
            disabled={!upgrade.affordable}
          />
        </View>
      </View>
      <ProgressBar label="Saved for wallet upgrade" fraction={savedFraction(upgrade)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  price: { maxWidth: '58%' },
  text: { flex: 1, gap: 2 },
});
