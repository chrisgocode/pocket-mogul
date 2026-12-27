import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

async function open(stage: number) {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'paths', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    businesses: [ownedBusiness('laundromat', { stage, treasuryCents: dollars('100,000') })],
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl: '/businesses/laundromat?section=deals' });
  return () => session.game.getSnapshot().state.businesses[0]?.specialization;
}

describe('the path of a business (BUS26)', () => {
  it('states both effects, is chosen for free, and then costs to change', async () => {
    const chosen = await open(3);
    await fireEvent.press(screen.getByRole('button', { name: 'Boom and bust, Choose' }));
    expect(screen.getByLabelText('Profit in normal times, +8%')).toBeOnTheScreen();
    expect(screen.getByLabelText('Profit in a downturn, -50%')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Confirm path' }));
    expect(await screen.findByText('Your path')).toBeOnTheScreen();
    expect(chosen()).toBe('boom_and_bust');
    await fireEvent.press(screen.getByRole('button', { name: /^Steady, \$/ }));
    await fireEvent.press(screen.getByRole('button', { name: /^Confirm path · \$/ }));
    expect(await screen.findByRole('button', { name: /^Boom and bust, \$/ })).toBeOnTheScreen();
    expect(chosen()).toBe('steady');
  });

  it('is announced before Regional', async () => {
    await open(2);
    await fireEvent.press(screen.getByRole('button', { name: '▸ Next unlocks' }));
    expect(screen.getByText('Steady, boom and bust, or recession-proof')).toBeOnTheScreen();
  });
});
