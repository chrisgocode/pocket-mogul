import { reachedOffers } from '@/application/milestoneOffers';
import { getContent } from '@/content';
import { useGame, useGameSnapshot } from '@/features/game/GameContext';

import { MilestoneOfferCard } from './MilestoneOfferCard';

export function MilestoneOffer() {
  const { storefront } = useGame();
  const { state } = useGameSnapshot();
  if (storefront.status !== 'open') return null;
  const offers = reachedOffers(state, getContent());
  return offers.length === 0 ? null : <MilestoneOfferCard offers={offers} />;
}
