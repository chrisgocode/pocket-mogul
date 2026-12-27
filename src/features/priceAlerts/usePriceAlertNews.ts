import { useCallback } from 'react';

import { newAlertsText } from '@/application/priceAlertView';
import { getContent } from '@/content';
import { useGame, useGameSnapshot } from '@/features/game/GameContext';
import { useDismissAfter } from '@/ui/effects/useDismissAfter';

const NEWS_MS = 8000;

export function usePriceAlertNews() {
  const game = useGame();
  const { state } = useGameSnapshot();
  const waiting = state.returnSummary.status === 'pending';
  const message = waiting ? undefined : newAlertsText(state, getContent());
  const dismiss = useCallback(
    () => void game.dispatch({ id: game.createCommandId(), command: { type: 'SeePriceAlerts' } }),
    [game],
  );
  useDismissAfter(message, { ms: NEWS_MS, dismiss });
  return { message, dismiss };
}
