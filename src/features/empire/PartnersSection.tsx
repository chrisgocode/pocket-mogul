import type { EmpirePartner } from '@/application/empireView';
import { Section } from '@/ui/Section';

import { PartnerCard } from './PartnerCard';

export function PartnersSection({ partners }: { partners: readonly EmpirePartner[] }) {
  if (partners.length === 0) return null;
  return (
    <Section title="One business away" note="Own one of these to unlock its bonuses.">
      {partners.map((partner) => (
        <PartnerCard key={partner.business.id} partner={partner} />
      ))}
    </Section>
  );
}
