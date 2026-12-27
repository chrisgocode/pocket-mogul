import { formatMoneyExact, moneyCents } from '@/domain/money';
import { AdRewardButton } from '@/features/adRewards/AdRewardButton';
import { BottomSheet } from '@/ui/BottomSheet';
import { Button } from '@/ui/Button';

import { NightManagerLink } from './NightManagerLink';
import { ReturnDetails } from './ReturnDetails';
import { ReturnHero } from './ReturnHero';
import { ReturnNextStep } from './ReturnNextStep';
import { ReturnStoryCard } from './ReturnStoryCard';
import { useReturnSummary } from './useReturnSummary';

const DOUBLE = 2n;

export function ReturnSummarySheet() {
  const { summary, dismiss } = useReturnSummary();
  if (summary === undefined) return null;
  return (
    <BottomSheet visible onRequestClose={dismiss}>
      <ReturnHero summary={summary} />
      <ReturnStoryCard story={summary.stories[0]} />
      <ReturnNextStep onLeave={dismiss} />
      {summary.capReached ? <NightManagerLink onLeave={dismiss} /> : null}
      <ReturnDetails summary={summary} />
      <AdRewardButton
        offer={{ kind: 'double_offline' }}
        name="Double offline earnings"
        reward={`double to ${formatMoneyExact(moneyCents(summary.totalCents * DOUBLE))}`}
      />
      <Button label="Continue" onPress={dismiss} />
    </BottomSheet>
  );
}
