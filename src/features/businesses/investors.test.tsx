import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const DAY_MS = 600_000;

async function open(stage: number) {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'backed', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    clock: { simulationMs: DAY_MS, lastWallCheckpointMs: 0 },
    cashCents: dollars('1,000,000'),
    businesses: [ownedBusiness('laundromat', { stage, treasuryCents: dollars('100,000') })],
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl: '/businesses/laundromat?section=deals' });
  return session;
}

const investorOf = (session: Awaited<ReturnType<typeof open>>) =>
  session.game.getSnapshot().state.businesses[0]?.investor.status;

describe('the investor on a business page (BUS24)', () => {
  it('states what the player keeps, then can be bought out', async () => {
    const session = await open(2);
    await fireEvent.press(screen.getByRole('button', { name: /^Review offer · you keep/ }));
    expect(screen.getByText(/% of payouts and withdrawals$/)).toBeOnTheScreen();
    expect(
      screen.getByText('$100,000.00, shared too unless you withdraw it first'),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Confirm deal' }));
    const buyBack = await screen.findByRole('button', { name: /^Buy back · / });
    expect(investorOf(session)).toBe('partner');
    await fireEvent.press(buyBack);
    await fireEvent.press(screen.getByRole('button', { name: /^Confirm · / }));
    expect(await screen.findByText('Synergies')).toBeOnTheScreen();
    expect(investorOf(session)).toBe('left');
  });

  it('is not there for a startup', async () => {
    await open(1);
    expect(screen.queryByText('Investor')).toBeNull();
  });
});
