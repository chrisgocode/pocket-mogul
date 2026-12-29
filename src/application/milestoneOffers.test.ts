import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState, type GameState } from '@/domain/gameState';
import type { OfferId } from '@/domain/offers';
import { ownedBusiness } from '@/domain/testRules';

import baseline from './fixtures/save-baseline.json';
import { listedOffer, reachedOffers } from './milestoneOffers';
import { PURCHASE_CATALOGUE } from './purchaseCatalogue';
import { encodeSave } from './saveFormat';
import { selectStore } from './storeView';
import { taxReturnOwner } from './taxTesting';
import { currentState, startTestGameFrom, withoutIncidents, type TestGame } from './testGame';

const HOUR_MS = 3_600_000;
const content = withoutIncidents(getContent());

const NEW: GameState = {
  ...freshGameState({ saveId: 'offers', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
  tutorial: { completedSteps: [], explanations: 'skipped' },
};
const OWNER: GameState = { ...NEW, businesses: [ownedBusiness('vending')] };
const CUSTOMER: GameState = { ...OWNER, entitlements: { founder: ['purchase-1'] } };

const ids = (state: GameState) => reachedOffers(state, content).map(({ id }) => id);
const stateOf = (session: TestGame) => session.game.getSnapshot().state;
const run = (
  session: TestGame,
  command: { type: 'AnswerOffer'; offer: OfferId } | { type: 'AcknowledgeReturnSummary' },
) => session.game.dispatch({ id: session.game.createCommandId(), command });

async function backAfter(state: GameState, awayMs: number): Promise<TestGame> {
  const session = await startTestGameFrom(state, { content });
  await session.game.pause();
  session.clock.advance(awayMs);
  await session.game.resume();
  await run(session, { type: 'AcknowledgeReturnSummary' });
  return session;
}

const listing = (...productIds: string[]) =>
  ({
    shelf: {
      status: 'listed',
      products: productIds.map((productId) => ({
        productId,
        displayName: productId,
        displayPrice: '$2.99',
        price: 2.99,
      })),
    },
    activity: { status: 'idle' },
    notice: { about: 'nothing' },
  }) as const;

describe('Starter pack', () => {
  const front = listing('pm_starter_pack', 'pm_golden_wallet', 'pm_night_manager');
  const sold = (state: GameState) =>
    selectStore(state, { catalogue: PURCHASE_CATALOGUE, front }).map((row) => row.productId);

  it('leads the Store with its real saving for a player who owns nothing', () => {
    expect(selectStore(NEW, { catalogue: PURCHASE_CATALOGUE, front })[0]).toMatchObject({
      productId: 'pm_starter_pack',
      saving: 'Save 50% against buying each part on its own.',
      offer: { status: 'forSale', price: '$2.99' },
    });
  });

  it('leaves the Store after any purchase', () => {
    expect(sold(CUSTOMER)).not.toContain('pm_starter_pack');
    const { tax } = taxReturnOwner();
    expect(sold({ ...NEW, tax: { ...tax, status: 'exempt' } })).not.toContain('pm_starter_pack');
  });

  it('is offered from the first business to a player who owns nothing', () => {
    expect(ids(NEW)).toEqual([]);
    expect(ids(OWNER)).toEqual(['starter_pack']);
    expect(ids(CUSTOMER)).toEqual([]);
  });
});

describe('milestone offers', () => {
  it('waits for the tutorial', () => {
    expect(ids({ ...OWNER, tutorial: { completedSteps: ['tap'], explanations: 'shown' } })).toEqual(
      [],
    );
  });

  it('offers the Night manager after an absence past the cap, and not a shorter one', async () => {
    expect(ids(stateOf(await backAfter(CUSTOMER, 7 * HOUR_MS)))).toEqual([]);
    expect(ids(stateOf(await backAfter(CUSTOMER, 9 * HOUR_MS)))).toEqual(['night_manager']);
    const owned = { ...CUSTOMER, entitlements: { nightManager: ['purchase-1'] } };
    expect(ids(stateOf(await backAfter(owned, 30 * HOUR_MS)))).toEqual([]);
  });

  it('offers the Tax exemption after three filed returns', () => {
    const { tax, ...rest } = taxReturnOwner();
    const [first] = tax.returns;
    const filed = (count: number): GameState => ({
      ...rest,
      tutorial: NEW.tutorial,
      entitlements: CUSTOMER.entitlements,
      tax: {
        ...tax,
        returns: Array.from({ length: count }, (_, index) => ({
          ...first!,
          id: index + 1,
          filing: { status: 'honest' as const },
        })),
      },
    });
    expect(ids(filed(2))).toEqual([]);
    expect(ids(filed(3))).toEqual(['tax_exemption']);
  });

  it('offers the Collector’s pass after a finished set', () => {
    const set = content.collection.sets.find(({ access }) => access === 'open');
    const collectibles = set!.pieceIds.map((pieceId) => ({
      pieceId,
      paidCents: NEW.cashCents,
      acquiredDay: 0,
    }));
    expect(ids({ ...CUSTOMER, collectibles })).toEqual(['collectors_pass']);
    expect(ids({ ...CUSTOMER, collectibles: collectibles.slice(1) })).toEqual([]);
  });

  it('never repeats an answered offer and stays quiet for a day of game time', async () => {
    const capped: GameState = {
      ...OWNER,
      offers: { longAbsence: 'reached', answered: [], quietUntilMs: 0 },
    };
    const session = await startTestGameFrom(capped, { content });
    expect(ids(stateOf(session))).toEqual(['night_manager', 'starter_pack']);
    await run(session, { type: 'AnswerOffer', offer: 'night_manager' });
    const answered = stateOf(session);
    expect(ids(answered)).toEqual([]);
    const later = (simulationMs: number) => ({
      ...answered,
      clock: { ...answered.clock, simulationMs },
    });
    expect(ids(later(answered.offers.quietUntilMs - 1))).toEqual([]);
    expect(ids(later(answered.offers.quietUntilMs))).toEqual(['starter_pack']);
  });

  it('shows only a product the store returned', () => {
    const offers = reachedOffers(OWNER, content);
    expect(listedOffer(offers, listing('pm_founder'))).toBeUndefined();
    expect(listedOffer(offers, listing('pm_starter_pack'))).toMatchObject({
      id: 'starter_pack',
      price: '$2.99',
    });
  });

  it('loads an older save with no offers answered and round trips', () => {
    expect(currentState(JSON.stringify(baseline)).offers).toEqual({
      longAbsence: 'none',
      answered: [],
      quietUntilMs: 0,
    });
    const offers = {
      longAbsence: 'reached' as const,
      answered: ['starter_pack'],
      quietUntilMs: HOUR_MS,
    };
    expect(currentState(encodeSave({ ...OWNER, offers })).offers).toEqual(offers);
  });
});
