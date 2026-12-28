import { CURRENT_ECONOMY_VERSION } from '@/content';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { PURCHASE_CATALOGUE } from '@/application/purchaseCatalogue';
import { purchasePolicy as testPolicy } from '@/application/purchaseTesting';
import { scriptedBilling } from '@/application/scriptedBilling';
import { startTestGameFrom, type TestGame } from '@/application/testGame';
import { freshGameState } from '@/domain/gameState';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const OWNER = {
  ...freshGameState({ saveId: 'offer', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
  tutorial: { completedSteps: [], explanations: 'skipped' as const },
  businesses: [ownedBusiness('vending')],
};

const purchasePolicy = {
  scopes: testPolicy.scopes,
  products: PURCHASE_CATALOGUE.map(({ productId, entitlements }) => ({
    productId,
    entitlements,
    productClass: 'nonConsumable' as const,
  })),
};

const starter = {
  productId: 'pm_starter_pack',
  displayName: 'Starter Pack',
  displayPrice: '$2.99',
  price: 2.99,
};

async function openEarn(): Promise<TestGame> {
  const billing = scriptedBilling({ completionOwner: 'application', products: [starter] });
  const session = await startTestGameFrom(OWNER, { billing, purchasePolicy });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl: '/home' });
  return session;
}

const SEE_IT = { name: 'See it in the Store for $2.99' };

describe('a milestone offer on Earn', () => {
  it('goes away for good on No thanks', async () => {
    const session = await openEarn();
    expect(await screen.findByRole('button', SEE_IT)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'No thanks' }));
    await session.game.flushTaps();
    expect(screen.queryByRole('button', SEE_IT)).toBeNull();
    expect(session.game.getSnapshot().state.offers.answered).toEqual(['starter_pack']);
  });

  it('opens the Store without buying anything', async () => {
    await openEarn();
    await fireEvent.press(await screen.findByRole('button', SEE_IT));
    expect(screen).toHavePathname('/store');
    expect(await screen.findByRole('button', { name: 'Buy Starter Pack for $2.99' })).toBeEnabled();
  });

  it('is absent from a build without a Store', async () => {
    const session = await startTestGameFrom(OWNER);
    mockGame = Promise.resolve({ status: 'ready', game: session.game });
    await renderRouter('src/app', { initialUrl: '/home' });
    expect(screen.queryByRole('button', { name: 'No thanks' })).toBeNull();
  });
});
