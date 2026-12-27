import { useRouter } from 'expo-router';

import type { EmpirePartner } from '@/application/empireView';
import { formatMoneyExact } from '@/domain/money';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { BusinessArt } from '@/ui/BusinessArt';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';

import { SynergyRow } from './SynergyRow';

const AVAILABILITY_TEXT: Readonly<Record<EmpirePartner['availability'], (tier: number) => string>> =
  {
    locked: (tier) => `Tier ${tier} · not unlocked yet`,
    affordable: (tier) => `Tier ${tier} · you can afford it`,
    short: (tier) => `Tier ${tier}`,
  };

export function PartnerCard({ partner }: { partner: EmpirePartner }) {
  const router = useRouter();
  const format = useMoneyFormat();
  const { business, availability, synergies } = partner;
  const status = AVAILABILITY_TEXT[availability](business.tier);
  return (
    <Card>
      <ListRow
        leading={<BusinessArt id={business.id} />}
        title={business.name}
        subtitle={status}
        value={format.short(business.price)}
        accessibilityLabel={`${business.name}, ${status}, ${formatMoneyExact(business.price)}`}
        onPress={() =>
          router.push({ pathname: '/businesses', params: { tier: String(business.tier) } })
        }
      />
      {synergies.map((synergy) => (
        <SynergyRow key={synergy.id} synergy={synergy} />
      ))}
    </Card>
  );
}
