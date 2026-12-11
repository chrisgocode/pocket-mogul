import type { Game, GameSnapshot } from '@/application/game';
import { reachesReviewMilestone } from '@/application/reviewPrompt';
import { getContent } from '@/content';
import { useGame } from '@/features/game/GameContext';

import { requestStoreReview } from './requestStoreReview';

function earnsReviewPrompt(claimedBefore: number, snapshot: GameSnapshot): boolean {
  return (
    snapshot.automaticAd === 'none' &&
    reachesReviewMilestone({
      before: claimedBefore,
      after: snapshot.state.claimedGoals.length,
      milestones: getContent().reviewPromptClaimedGoals,
    })
  );
}

async function claimGoals(game: Game, goalIds: readonly string[]): Promise<void> {
  const claimedBefore = game.getSnapshot().state.claimedGoals.length;
  await game.dispatch({ id: game.createCommandId(), command: { type: 'ClaimGoals', goalIds } });
  if (earnsReviewPrompt(claimedBefore, game.getSnapshot())) await requestStoreReview();
}

export function useClaimGoals() {
  const game = useGame();
  return (goalIds: readonly string[]) => {
    claimGoals(game, goalIds).catch(() => undefined);
  };
}
