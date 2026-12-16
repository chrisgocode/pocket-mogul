import { StyleSheet, View } from 'react-native';

import type { StoreRow } from '@/application/storeView';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Icon, type IconName } from '@/ui/Icons';
import { PriceChip } from '@/ui/PriceChip';
import { AppText } from '@/ui/Typography';
import { colors, radius, size, spacing } from '@/ui/tokens';

const productIcons: Readonly<Record<string, IconName>> = {
  pm_mogul_bundle: 'briefcase',
  pm_tax_exemption: 'taxes',
  pm_remove_ads: 'check',
  pm_vip_pass: 'richList',
  pm_golden_wallet: 'home',
  pm_night_manager: 'activity',
  pm_founder: 'goals',
  pm_collectors_pass: 'collection',
};
export function StoreProductCard({ row, onBuy }: { row: StoreRow; onBuy: () => void }) {
  const { offer } = row;
  const icon = productIcons[row.productId] ?? 'store';
  return (
    <Card accessibilityLabel={row.name} highlighted={row.saving !== undefined}>
      <View style={styles.row}>
        <View style={styles.disc}>
          <Icon name={icon} color={colors.gold} size={size.iconMedium} />
        </View>
        <AppText variant="heading" style={styles.text}>
          {row.name}
        </AppText>
        {offer.status === 'owned' ? (
          <PriceChip icon="check" label="Owned" accessibilityLabel={`${row.name} owned`} />
        ) : (
          <Button
            size="compact"
            label={offer.status === 'buying' ? 'Buying…' : offer.price}
            accessibilityLabel={`Buy ${row.name} for ${offer.price}`}
            disabled={offer.status === 'buying'}
            onPress={onBuy}
          />
        )}
      </View>
      <AppText>{row.pitch}</AppText>
      {row.saving === undefined ? null : (
        <AppText variant="caption" style={styles.saving}>
          {row.saving}
        </AppText>
      )}
      {row.finePrint === undefined ? null : (
        <AppText variant="caption" muted>
          {row.finePrint}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  disc: {
    width: size.rowBadge,
    height: size.rowBadge,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  text: { flex: 1, minWidth: 0 },
  saving: { color: colors.highlight, fontWeight: '700' },
});
