import type { BusinessSale } from '@/application/businessDetailView';
import { formatMoneyExact } from '@/domain/money';
import { formatCashChange } from '@/features/game/priceFormat';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';

function sellNote(sale: BusinessSale, returnPercent: number): string {
  if (sale.listed === true)
    return 'Pays your stake at market price after the stock sell fee. Treasury is already included in that share value.';
  const worth = `${returnPercent}% of the ${formatMoneyExact(sale.spendCents)} spent on purchase, units and upgrades, plus its ${formatMoneyExact(sale.treasuryCents)} treasury`;
  return sale.investorPercent > 0
    ? `Pays ${worth}, less your investor's ${sale.investorPercent}%.`
    : `Pays ${worth}.`;
}

export function SellCard({
  name,
  sale,
  returnPercent,
  onReview,
}: {
  name: string;
  sale: BusinessSale;
  returnPercent: number;
  onReview: () => void;
}) {
  const format = useMoneyFormat();
  return (
    <Card>
      <AppText variant="heading">Sell</AppText>
      <AppText muted>{sellNote(sale, returnPercent)}</AppText>
      <Button
        label={`Sell · ${format.shortGain(sale.proceedsCents)}`}
        accessibilityLabel={`Sell ${name}, Sell · ${formatCashChange(sale.proceedsCents)}`}
        variant="secondary"
        onPress={onReview}
      />
    </Card>
  );
}
