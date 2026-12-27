import type { EmpireCompany } from '@/application/empireView';
import { LISTING_STAGE } from '@/domain/business/listingState';
import { stageName } from '@/features/businesses/businessFormat';
import { Card } from '@/ui/Card';
import { Section } from '@/ui/Section';

import { CompanyRow } from './CompanyRow';

const NOTE = `A business can go public from ${stageName(LISTING_STAGE)}. Selling shares raises treasury cash and gives outside shareholders part of its payouts.`;

const isReady = (company: EmpireCompany) => company.status === 'ready';

export function CompaniesSection({ companies }: { companies: readonly EmpireCompany[] }) {
  if (companies.length === 0) return null;
  const ready = companies.filter(isReady);
  const others = companies.filter((company) => !isReady(company));
  return (
    <>
      {ready.length === 0 ? null : (
        <Section title="Ready to go public" note={NOTE}>
          <Card highlighted>
            {ready.map((company) => (
              <CompanyRow key={company.businessId} company={company} />
            ))}
          </Card>
        </Section>
      )}
      {others.length === 0 ? null : (
        <Section
          title={ready.length === 0 ? 'Going public' : 'Your other companies'}
          {...(ready.length === 0 ? { note: NOTE } : {})}
        >
          <Card>
            {others.map((company) => (
              <CompanyRow key={company.businessId} company={company} />
            ))}
          </Card>
        </Section>
      )}
    </>
  );
}
