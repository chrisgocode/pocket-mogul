import { useRouter } from 'expo-router';

import type { EmpireCompany } from '@/application/empireView';
import { stageName } from '@/features/businesses/businessFormat';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { BusinessArt } from '@/ui/BusinessArt';
import { ListRow } from '@/ui/ListRow';

const SECTIONS: Readonly<Record<EmpireCompany['status'], string>> = {
  ready: 'deals',
  public: 'deals',
  growing: 'grow',
  closed: 'treasury',
};

const stageCount = (count: number) => (count === 1 ? '1 stage' : `${count} stages`);

function statusText(company: EmpireCompany): string {
  if (company.status === 'ready') return 'Ready: choose a ticker and a share to sell';
  if (company.status === 'closed') return 'Reopen it before going public';
  if (company.status === 'public')
    return `Public as ${company.ticker} · you own ${company.heldPercent}%`;
  return `${stageName(company.stage)} · ${stageCount(company.stagesToGo)} to go`;
}

export function CompanyRow({ company }: { company: EmpireCompany }) {
  const router = useRouter();
  const format = useMoneyFormat();
  return (
    <ListRow
      leading={<BusinessArt id={company.businessId} />}
      title={company.name}
      subtitle={statusText(company)}
      value={format.short(company.valuationCents)}
      detail="Worth"
      onPress={() =>
        router.push({
          pathname: '/businesses/[businessId]',
          params: { businessId: company.businessId, section: SECTIONS[company.status] },
        })
      }
    />
  );
}
