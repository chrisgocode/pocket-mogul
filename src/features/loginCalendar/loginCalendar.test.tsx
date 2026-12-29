import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom, type TestGame } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const fresh = freshGameState({
  saveId: 'login-calendar',
  economyVersion: CURRENT_ECONOMY_VERSION,
  wallMs: 1_800_000_000_000,
});

async function openDaily(claims: number): Promise<TestGame> {
  const session = await startTestGameFrom({
    ...fresh,
    loginCalendar: { claims, lastClaimDayKey: 'long-ago' },
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl: '/home' });
  await fireEvent.press(screen.getByRole('button', { name: 'Open Daily, reward ready' }));
  return session;
}

async function claim({ game }: TestGame, reward: string): Promise<void> {
  const name = `Claim ${reward} from the login calendar`;
  await fireEvent.press(screen.getByRole('button', { name }));
  await act(() => game.checkpoint());
}

describe('the login calendar on the Daily sheet (UX08)', () => {
  it('pays the day once and points at tomorrow', async () => {
    const session = await openDaily(0);
    expect(screen.getByLabelText('Login calendar, Day 1 of 30, 0 claimed')).toBeOnTheScreen();
    await claim(session, '$25.00');
    expect(screen.getByLabelText('Login calendar, Day 2 of 30, 1 claimed')).toBeOnTheScreen();
    expect(screen.getByText(/^Come back tomorrow for day 2\./)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /login calendar$/ })).not.toBeOnTheScreen();
    expect(session.game.getSnapshot().state.cashCents).toBe(dollars('25'));
  });

  it('gives a collectible on every sixth day', async () => {
    const session = await openDaily(5);
    await claim(session, 'Engraved Desk Nameplate');
    expect(session.game.getSnapshot().state.collectibles).toMatchObject([
      { pieceId: 'engraved_desk_nameplate' },
    ]);
  });
});
