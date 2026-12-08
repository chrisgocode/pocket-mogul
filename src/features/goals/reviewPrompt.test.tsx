import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { isAvailableAsync, requestReview } from 'expo-store-review';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { freshGameState } from '@/domain/gameState';

jest.mock('expo-store-review', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  requestReview: jest.fn(() => Promise.resolve()),
}));

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const goalIds = getContent()
  .goals.slice(0, 6)
  .map((goal) => goal.id);

async function openGoalsWith(progress: { reached: number; claimed: number }): Promise<void> {
  const session = await startTestGameFrom({
    ...freshGameState({
      saveId: 'review-prompt',
      economyVersion: CURRENT_ECONOMY_VERSION,
      wallMs: 0,
    }),
    goals: {
      completed: goalIds.slice(0, progress.reached).map((goalId) => ({ goalId, simulationMs: 0 })),
      pinnedGoalId: null,
    },
    claimedGoals: goalIds.slice(0, progress.claimed),
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl: '/goals' });
}

beforeEach(() => {
  jest.mocked(requestReview).mockClear();
  jest.mocked(isAvailableAsync).mockClear();
});

describe('asking for an App Store rating', () => {
  it('asks once the 5th goal reward is claimed', async () => {
    await openGoalsWith({ reached: 5, claimed: 4 });
    await fireEvent.press(screen.getByRole('button', { name: /^Claim 1 reward/ }));
    await waitFor(() => expect(requestReview).toHaveBeenCalledTimes(1));
  });

  it('does not ask for the 6th goal reward', async () => {
    await openGoalsWith({ reached: 6, claimed: 5 });
    await fireEvent.press(screen.getByRole('button', { name: /^Claim 1 reward/ }));
    expect(screen.queryByRole('button', { name: /^Claim 1 reward/ })).toBeNull();
    expect(requestReview).not.toHaveBeenCalled();
  });

  it('does not ask where the store cannot show a rating prompt', async () => {
    jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
    await openGoalsWith({ reached: 5, claimed: 4 });
    await fireEvent.press(screen.getByRole('button', { name: /^Claim 1 reward/ }));
    expect(screen.queryByRole('button', { name: /^Claim 1 reward/ })).toBeNull();
    expect(isAvailableAsync).toHaveBeenCalledTimes(1);
    expect(requestReview).not.toHaveBeenCalled();
  });
});
