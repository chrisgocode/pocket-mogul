import type { OwnedBusinessDetail } from '@/application/businessDetailView';
import { Disclosure } from '@/ui/Disclosure';
import { Section } from '@/ui/Section';
import { DealsSection } from './DealsSection';
import { InvestorSection } from './InvestorSection';
import { LockedDealsCard } from './LockedDealsCard';
import { SpecializationSection } from './SpecializationSection';
import { SynergiesSection } from './SynergiesSection';
import type { BusinessAction } from './businessAction';
const REGIONAL_STAGE = 3;
export function BusinessAdvanced({
  detail,
  onReview,
}: {
  detail: OwnedBusinessDetail;
  onReview: (action: BusinessAction) => void;
}) {
  return (
    <>
      <SynergiesSection detail={detail} />
      <InvestorSection business={detail.business} onReview={onReview} />
      {detail.stage >= REGIONAL_STAGE ? (
        <>
          <SpecializationSection business={detail.business} onReview={onReview} />
          <DealsSection detail={detail} onReview={onReview} />
        </>
      ) : (
        <Disclosure title="Next unlocks">
          <SpecializationSection business={detail.business} onReview={onReview} />
          <Section title="Deals">
            <LockedDealsCard unlockStage={REGIONAL_STAGE} />
          </Section>
        </Disclosure>
      )}
    </>
  );
}
