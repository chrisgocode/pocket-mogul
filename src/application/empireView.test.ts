import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { quantityMicrounits, dollars } from '@/domain/money';
import { SHARE_PERCENT } from '@/domain/business/listingState';
import type { OwnedBusiness } from '@/domain/business/owned';
import { freshGameState } from '@/domain/gameState';
import { ownedBusiness } from '@/domain/testRules';

import { selectEmpire } from './empireView';
import { startTestGameFrom } from './testGame';

const content = getContent();

async function empireOf(businesses: readonly OwnedBusiness[]) {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'empire', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    cashCents: dollars('100'),
    businesses,
  });
  return selectEmpire(session.game.getSnapshot(), content);
}

describe('the Empire view (BUS22)', () => {
  it('accounts for every synergy exactly once', async () => {
    const empire = await empireOf([
      ownedBusiness('bakery', { synergies: ['coffee_kiosk_orders_bakery'] }),
      ownedBusiness('coffee_kiosk'),
    ]);
    const shown = [
      ...empire.held,
      ...empire.partners.flatMap((partner) => partner.synergies),
      ...empire.later,
    ].map((synergy) => synergy.id);
    expect(new Set(shown).size).toBe(shown.length);
    expect(new Set(shown)).toEqual(new Set(content.synergies.links.map((link) => link.id)));
  });

  it('counts a synergy as running only once it has started', async () => {
    const empire = await empireOf([
      ownedBusiness('bakery', { synergies: ['coffee_kiosk_orders_bakery'] }),
      ownedBusiness('coffee_kiosk'),
    ]);
    expect(empire.runningCount).toBe(1);
    expect(empire.held.map(({ id, status }) => ({ id, status }))).toEqual([
      { id: 'coffee_kiosk_orders_bakery', status: 'active' },
      { id: 'bakery_supplies_coffee_kiosk', status: 'starting' },
    ]);
  });

  it('names what a missing business would unlock in both directions', async () => {
    const { partners } = await empireOf([ownedBusiness('bakery')]);
    const foodCart = partners.find((partner) => partner.business.id === 'food_cart');
    expect(foodCart?.synergies.map((synergy) => synergy.id)).toEqual([
      'bakery_supplies_food_cart',
      'food_cart_orders_bakery',
    ]);
  });

  it('sorts companies by what they need before they can go public', async () => {
    const { companies } = await empireOf([
      ownedBusiness('vending', { stage: 2, treasuryCents: dollars('1') }),
      ownedBusiness('bakery', { stage: 4, treasuryCents: dollars('9000000') }),
      ownedBusiness('food_cart', {
        stage: 4,
        status: 'closed',
        treasuryCents: dollars('0'),
      }),
      ownedBusiness('coffee_kiosk', {
        stage: 4,
        treasuryCents: dollars('99000000'),
        listing: {
          status: 'listed',
          ticker: 'KIO',
          sharesHeld: quantityMicrounits(80n * SHARE_PERCENT),
          payoutShareRemainder: 0,
        },
      }),
    ]);
    expect(companies).toEqual([
      expect.objectContaining({ businessId: 'coffee_kiosk', status: 'public', heldPercent: 80 }),
      expect.objectContaining({ businessId: 'bakery', status: 'ready' }),
      expect.objectContaining({ businessId: 'food_cart', status: 'closed' }),
      expect.objectContaining({ businessId: 'vending', status: 'growing', stagesToGo: 2 }),
    ]);
  });
});
