import { useRouter } from 'expo-router';

import type { DividendPayer } from '@/application/dividendIncomeView';
import { formatQuantity } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { LogoMark } from '@/ui/LogoMark';
import { Section } from '@/ui/Section';

import { hourlyYieldText } from './dividendFormat';

function holdingText({ quantity, yieldBps }: DividendPayer): string {
  const held = `${formatQuantity(quantity)} shares`;
  return yieldBps === undefined ? held : `${held} · ${hourlyYieldText(yieldBps)} on cost`;
}

export function DividendPayers({ payers }: { payers: readonly DividendPayer[] }) {
  const router = useRouter();
  const format = useMoneyFormat();
  return (
    <Section title="Top payers">
      <Card>
        {payers.map((payer) => (
          <ListRow
            key={payer.stock.id}
            leading={<LogoMark logo={payer.stock.logo} />}
            title={payer.stock.name}
            subtitle={holdingText(payer)}
            value={`${format.short(payer.perHourCents)}/hr`}
            detail={`${payer.sharePercent}% of total`}
            onPress={() =>
              router.push({ pathname: '/markets/[assetId]', params: { assetId: payer.stock.id } })
            }
          />
        ))}
      </Card>
    </Section>
  );
}
