import { StyleSheet, View } from 'react-native';
import type { BusinessOffer } from '@/application/businessesView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { BusinessArt } from '@/ui/BusinessArt';
import { PriceChip } from '@/ui/PriceChip';
import { Tile, type TileVariant } from '@/ui/Tile';
import { spacing } from '@/ui/tokens';
import { AppText } from '@/ui/Typography';

import { formatPerDay } from './businessFormat';

function buyLabel(offer: BusinessOffer): string {
  return offer.affordable
    ? `Buy · ${formatMoneyExact(offer.business.price)}`
    : `Need ${formatMoneyExact(offer.shortfallCents)} more`;
}

function tileVariant(offer: BusinessOffer, highlighted: boolean): TileVariant {
  if (offer.status === 'locked') return 'locked';
  return highlighted ? 'highlighted' : 'open';
}

type BusinessOfferTileProps = {
  offer: BusinessOffer;
  highlighted: boolean;
  onReview: (offer: BusinessOffer) => void;
};
export function BusinessOfferTile({ offer, highlighted, onReview }: BusinessOfferTileProps) {
  const { business } = offer;
  const format = useMoneyFormat();
  const locked = offer.status === 'locked';
  const profit = `Profit ${formatPerDay(offer.profitPerDayCents)}`;
  return (
    <Tile
      layout="row"
      variant={tileVariant(offer, highlighted)}
      accessibilityLabel={
        locked
          ? `${business.name}, ${profit}, ${formatMoneyExact(business.price)}, locked`
          : `Buy ${business.name}, ${profit}, ${buyLabel(offer)}`
      }
      onPress={locked ? undefined : () => onReview(offer)}
      disabled={!offer.affordable}
    >
      <BusinessArt id={business.id} />
      <View style={styles.copy}>
        <AppText variant="heading">{business.name}</AppText>
        <AppText variant="caption" muted>
          {format.shortGain(offer.profitPerDayCents)}/day
        </AppText>
      </View>
      <View style={styles.price}>
        <PriceChip
          label={format.short(business.price)}
          icon={locked ? 'lock' : undefined}
          tone={offer.affordable && !locked ? 'accent' : 'muted'}
        />
      </View>
    </Tile>
  );
}
const styles = StyleSheet.create({
  copy: { flex: 1, gap: spacing.xs },
  price: { maxWidth: '36%' },
});
