import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import type { OwnedBusiness } from '@/domain/business/owned';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

async function open(initialUrl: string, businesses: readonly OwnedBusiness[]) {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'empire', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    cashCents: dollars('100'),
    businesses,
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
}

describe('the Empire page (BUS22)', () => {
  it('opens from Businesses once the player owns one', async () => {
    await open('/businesses', [ownedBusiness('bakery')]);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Your empire, 0 of 18 synergies running, →' }),
    );
    expect(screen).toHavePathname('/businesses/empire');
    expect(screen.getByLabelText('0 of 18 synergies running')).toBeOnTheScreen();
  });

  it('is not offered before the first business', async () => {
    await open('/businesses', []);
    expect(screen.queryByText('Your empire')).not.toBeOnTheScreen();
  });

  it('shows what a missing business would unlock and opens its tier', async () => {
    await open('/businesses/empire', [ownedBusiness('bakery')]);
    expect(
      screen.getByLabelText('Buns at cost, Bakery helps Food Cart, -6% cost per customer'),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Food Cart, Tier 1/ }));
    expect(screen).toHavePathname('/businesses');
  });

  it('lists a company that can go public and opens its deals', async () => {
    await open('/businesses/empire', [
      ownedBusiness('bakery', { stage: 4, treasuryCents: dollars('5000') }),
      ownedBusiness('vending', { stage: 2 }),
    ]);
    expect(screen.getByRole('header', { name: 'Ready to go public' })).toBeOnTheScreen();
    expect(screen.getByText('Local · 2 stages to go')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Bakery, Ready/ }));
    expect(screen.getByText('Go public')).toBeOnTheScreen();
  });
});
