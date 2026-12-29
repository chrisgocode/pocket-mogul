import type { PurchaseResult } from './billingPort';
import { ownership, purchasePolicy } from './purchaseTesting';
import { scriptedBilling } from './scriptedBilling';
import type { TelemetryEvent } from './telemetry';
import { startObservedTestGame } from './testGame';

const products = [
  { productId: 'test-exemption', displayName: 'Exemption', displayPrice: '$1.99', price: 1.99 },
];

async function play(purchases: readonly PurchaseResult[] = []) {
  const events: TelemetryEvent[] = [];
  const session = await startObservedTestGame({
    billing: scriptedBilling({ completionOwner: 'application', products, purchases }),
    purchasePolicy,
    telemetry: { record: (event) => void events.push(event) },
  });
  const seen = (prefix: string) =>
    events
      .filter(({ name }) => name.startsWith(prefix))
      .map(({ name, details }) => ({ name, details }));
  return { ...session, seen };
}

describe('session telemetry', () => {
  it('reports how long the player stayed and when they came back', async () => {
    const { game, clock, seen } = await play();
    clock.advance(60_000);
    await game.pause();
    clock.advance(3_600_000);
    await game.resume();
    clock.advance(5000);
    await game.pause();
    expect(seen('session')).toEqual([
      { name: 'session_started', details: { launch: 'cold' } },
      { name: 'session_ended', details: { playedMs: 60_000 } },
      { name: 'session_started', details: { launch: 'return', awayMs: 3_600_000 } },
      { name: 'session_ended', details: { playedMs: 5000 } },
    ]);
  });

  it('continues the same session after a glance away', async () => {
    const { game, clock, seen } = await play();
    clock.advance(60_000);
    await game.pause();
    clock.advance(10_000);
    await game.resume();
    clock.advance(5000);
    await game.pause();
    expect(seen('session')).toEqual([
      { name: 'session_started', details: { launch: 'cold' } },
      { name: 'session_ended', details: { playedMs: 60_000 } },
      { name: 'session_ended', details: { playedMs: 65_000 } },
    ]);
  });
});

describe('store telemetry', () => {
  it.each<[string, PurchaseResult]>([
    ['delivered', { status: 'completed', ownership }],
    ['cancelled', { status: 'cancelled' }],
    ['declined', { status: 'declined' }],
  ])('reports a checkout that ends %s with its product and price', async (outcome, result) => {
    const { game, seen } = await play([result]);
    game.storefront.opened();
    await new Promise<void>((resolve) => {
      game.storefront.subscribe(resolve);
    });
    await game.storefront.buy('test-exemption');
    const product = { productId: 'test-exemption', displayPrice: '$1.99', price: 1.99 };
    expect(seen('store')).toEqual([{ name: 'store_opened', details: {} }]);
    expect(seen('checkout')).toEqual([
      { name: 'checkout_started', details: product },
      { name: 'checkout_finished', details: { ...product, outcome } },
    ]);
  });
});
