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

async function open(initialUrl: string, treasury = '100,000') {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'asked', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    clock: { simulationMs: 6 * DAY_MS, lastWallCheckpointMs: 0 },
    businesses: [ownedBusiness('car_wash', { treasuryCents: dollars(treasury) })],
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
  return session;
}

const answerOf = (session: Awaited<ReturnType<typeof open>>) =>
  session.game.getSnapshot().state.dilemmaAnswer;

describe('a dilemma on screen (BUS23)', () => {
  it('waits under Needs attention and opens its business', async () => {
    await open('/home');
    await fireEvent.press(screen.getByRole('button', { name: 'Open Alerts, 1 waiting' }));
    await fireEvent.press(screen.getByRole('button', { name: /Car Wash · open for 1h/ }));
    expect(screen).toHavePathname('/businesses/car_wash');
    expect(screen.getByText(/^Open for 1h/)).toBeOnTheScreen();
  });

  it('can be left alone at no cost', async () => {
    const session = await open('/businesses/car_wash');
    await fireEvent.press(screen.getByRole('button', { name: 'Leave it' }));
    expect(await screen.findByText('Car Wash')).toBeOnTheScreen();
    expect(answerOf(session)).toMatchObject({ outcome: 'passed' });
    expect(screen.queryByRole('button', { name: 'Leave it' })).toBeNull();
  });
});
