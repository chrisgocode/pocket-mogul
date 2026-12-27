import { selectSpecialization } from '@/application/specializationView';
import { getContent, type Business } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { Section } from '@/ui/Section';

import type { BusinessAction } from './businessAction';
import { LockedMechanicCard } from './LockedMechanicCard';
import { LOCKED_PATH } from './lockedMechanicText';
import { PathOptions } from './PathOptions';
import { effectText } from './specializationFormat';

export function SpecializationSection({
  business,
  onReview,
}: {
  business: Business;
  onReview: (action: BusinessAction) => void;
}) {
  const content = getContent();
  const view = selectSpecialization(useGameSnapshot(), { businessId: business.id, content });
  if (view.status === 'none') return null;
  if (view.status === 'locked')
    return <LockedMechanicCard text={LOCKED_PATH} unlockStage={view.fromStage} />;
  const undecided = effectText({ normalPercent: 0, slumpPercent: view.undecidedSlumpPercent });
  const note =
    view.current === 'none'
      ? `Choosing is free, changing later is not. Without a path: ${undecided.toLowerCase()}.`
      : 'A change is paid from this treasury.';
  return (
    <Section title="Path" note={note}>
      <PathOptions business={business} view={view} onReview={onReview} />
    </Section>
  );
}
