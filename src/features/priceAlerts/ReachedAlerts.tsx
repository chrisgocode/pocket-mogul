import { useRouter } from 'expo-router';

import { alertText, type ReachedLine } from '@/application/priceAlertView';
import { formatPriceCompact } from '@/domain/money';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { LogoMark } from '@/ui/LogoMark';
import { Section } from '@/ui/Section';

export function ReachedAlerts({ reached }: { reached: readonly ReachedLine[] }) {
  const router = useRouter();
  if (reached.length === 0) return null;
  return (
    <Section title="Reached" note="The last ten, newest first.">
      <Card>
        {reached.map(({ alert, asset, nowPrice, tick }) => (
          <ListRow
            key={`${asset.id}:${alert.direction}:${tick}`}
            leading={<LogoMark logo={asset.logo} />}
            title={asset.name}
            subtitle={alertText(alert)}
            value={formatPriceCompact(nowPrice)}
            detail="Now"
            onPress={() =>
              router.push({ pathname: '/markets/[assetId]', params: { assetId: asset.id } })
            }
          />
        ))}
      </Card>
    </Section>
  );
}
