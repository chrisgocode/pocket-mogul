import { useRouter } from 'expo-router';

import type { DividendPick } from '@/application/dividendIncomeView';
import { formatMoneyExact } from '@/domain/money';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { LogoMark } from '@/ui/LogoMark';
import { Section } from '@/ui/Section';

import { hourlyYieldText } from './dividendFormat';

export function DividendPicks({ picks }: { picks: readonly DividendPick[] }) {
  const router = useRouter();
  if (picks.length === 0) return null;
  return (
    <Section title="Highest payers you don't own" note="Hourly dividend at today's share price.">
      <Card>
        {picks.map(({ stock, yieldBps }) => (
          <ListRow
            key={stock.id}
            leading={<LogoMark logo={stock.logo} />}
            title={stock.name}
            subtitle={`${formatMoneyExact(stock.dividendCentsPerSharePerHour)} a share`}
            value={hourlyYieldText(yieldBps)}
            onPress={() =>
              router.push({ pathname: '/markets/[assetId]', params: { assetId: stock.id } })
            }
          />
        ))}
      </Card>
    </Section>
  );
}
