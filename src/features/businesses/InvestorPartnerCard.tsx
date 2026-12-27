import type { InvestorPartnerView } from '@/application/investorView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { DetailLine } from '@/ui/DetailLine';
import { ListRow } from '@/ui/ListRow';

export function InvestorPartnerCard({
  partner,
  onReview,
}: {
  partner: InvestorPartnerView;
  onReview: () => void;
}) {
  const format = useMoneyFormat();
  const action = partner.affordable
    ? `Buy back · ${format.short(partner.priceCents)}`
    : `Need ${format.short(partner.shortfallCents)} more cash`;
  return (
    <Card>
      <ListRow
        title={partner.name}
        subtitle={partner.about}
        value={`${partner.sharePercent}%`}
        detail="of payouts"
      />
      <DetailLine label="Put in" value={formatMoneyExact(partner.investedCents)} />
      <DetailLine label="Received so far" value={formatMoneyExact(partner.receivedCents)} />
      <Button
        label={action}
        disabled={!partner.affordable}
        variant="secondary"
        onPress={onReview}
      />
    </Card>
  );
}
