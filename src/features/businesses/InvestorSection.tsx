import { selectInvestor } from '@/application/investorView';
import { getContent, type Business } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { Section } from '@/ui/Section';

import type { BusinessAction } from './businessAction';
import { buyOutText, investorOfferText } from './investorActionText';
import { InvestorOfferCard } from './InvestorOfferCard';
import { InvestorPartnerCard } from './InvestorPartnerCard';

type Signature = Extract<BusinessAction, { kind: 'signature' }>;

const OFFER_NOTE = 'Money for the treasury now, for a share of what the business pays you.';
const PARTNER_NOTE = 'They share payouts and withdrawals until you buy them out.';

export function InvestorSection({
  business,
  onReview,
}: {
  business: Business;
  onReview: (action: BusinessAction) => void;
}) {
  const businessId = business.id;
  const view = selectInvestor(useGameSnapshot(), { businessId, content: getContent() });
  if (view.status === 'none') return null;
  const offered = view.status === 'offered';
  const sign = (command: Signature['command'], text: Signature['text']) =>
    onReview({ kind: 'signature', business, command, text });
  return (
    <Section title="Investor" note={offered ? OFFER_NOTE : PARTNER_NOTE}>
      {offered ? (
        <InvestorOfferCard
          offer={view}
          onReview={() =>
            sign(
              { type: 'AcceptInvestor', businessId, amountCents: view.amountCents },
              investorOfferText(view),
            )
          }
        />
      ) : (
        <InvestorPartnerCard
          partner={view}
          onReview={() =>
            sign(
              { type: 'BuyOutInvestor', businessId, amountCents: view.priceCents },
              buyOutText(view),
            )
          }
        />
      )}
    </Section>
  );
}
