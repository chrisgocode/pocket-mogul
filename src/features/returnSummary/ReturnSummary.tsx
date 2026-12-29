import type { ReturnSummaryView } from '@/application/returnSummaryView';
import { formatMoneyExact, moneyCents } from '@/domain/money';
import { AdRewardButton } from '@/features/adRewards/AdRewardButton';
import { ReminderPrompt } from '@/features/reminders/ReminderPrompt';
import { Button } from '@/ui/Button';

import { NightManagerLink } from './NightManagerLink';
import { ReturnDetails } from './ReturnDetails';
import { ReturnHero } from './ReturnHero';
import { ReturnNextStep } from './ReturnNextStep';
import { ReturnStoryCard } from './ReturnStoryCard';

const DOUBLE = 2n;

export function ReturnSummary({
  summary,
  dismiss,
}: {
  summary: ReturnSummaryView;
  dismiss: () => void;
}) {
  return (
    <>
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
      <ReminderPrompt />
      <Button label="Continue" onPress={dismiss} />
    </>
  );
}
