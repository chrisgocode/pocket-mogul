import type { InvestorOfferView } from '@/application/investorView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';

export function InvestorOfferCard({
  offer,
  onReview,
}: {
  offer: InvestorOfferView;
  onReview: () => void;
}) {
  const format = useMoneyFormat();
  const { investor, amountCents, keepPercent } = offer;
  return (
    <Card>
      <ListRow
        title={investor.name}
        subtitle={investor.about}
        value={format.short(amountCents)}
        detail={`for ${investor.sharePercent}% of payouts`}
        accessibilityLabel={`${investor.name}, ${investor.about}, offers ${formatMoneyExact(amountCents)} for ${investor.sharePercent}% of payouts. You keep ${keepPercent}%`}
      />
      <Button label={`Review offer · you keep ${keepPercent}%`} onPress={onReview} />
    </Card>
  );
}
