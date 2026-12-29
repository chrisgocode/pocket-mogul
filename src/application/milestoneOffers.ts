import type { Content } from '@/content';
import { holdsAnyEntitlement, holdsEntitlement } from '@/domain/entitlements';
import type { GameState } from '@/domain/gameState';
import { OFFERS, type OfferId } from '@/domain/offers';
import { isTutorialFinished } from '@/domain/tutorial';

import { durationText } from './clockText';
import { selectCollectionSets } from './collectionSetsView';
import type { StorefrontState } from './storefront';

type Offer = {
  readonly id: OfferId;
  readonly productId: string;
  readonly title: string;
  readonly body: string;
};

export type ListedOffer = Offer & { readonly price: string };

type Milestone = {
  readonly productId: string;
  readonly reached: (state: GameState, content: Content) => boolean;
  readonly text: (content: Content) => { readonly title: string; readonly body: string };
};

function filedReturns({ tax }: GameState): number {
  if (tax.status !== 'active') return 0;
  return tax.returns.filter(({ filing }) => filing.status !== 'unfiled').length;
}

const MILESTONES: Readonly<Record<OfferId, Milestone>> = {
  night_manager: {
    productId: 'pm_night_manager',
    reached: (state) =>
      state.offers.longAbsence === 'reached' && !holdsEntitlement(state, 'nightManager'),
    text: ({ economy, purchases }) => ({
      title: 'Away for a long time?',
      body: `Your empire earns for ${durationText(economy.time.offlineCapMs)} while you are away. A Night manager makes that ${durationText(purchases.nightManagerOfflineCapMs)}, for good.`,
    }),
  },
  tax_exemption: {
    productId: 'pm_tax_exemption',
    reached: (state, { purchases }) => filedReturns(state) >= purchases.taxOfferAfterReturns,
    text: () => ({
      title: 'Had enough of tax returns?',
      body: 'The Tax exemption ends filing and tax for good, on this save and every new one.',
    }),
  },
  collectors_pass: {
    productId: 'pm_collectors_pass',
    reached: (state, content) =>
      !holdsEntitlement(state, 'collectorsPass') &&
      selectCollectionSets(state, content).completedCount > 0,
    text: () => ({
      title: 'You finished a set',
      body: "The Collector's pass adds a fourth lot to every auction and a set only pass holders are offered.",
    }),
  },
  starter_pack: {
    productId: 'pm_starter_pack',
    reached: (state) => state.businesses.length > 0 && !holdsAnyEntitlement(state),
    text: ({ purchases }) => ({
      title: 'Starter pack',
      body: `Every tap pays ${purchases.goldenWalletTapMultiplier} times as much, and your empire earns for up to ${durationText(purchases.nightManagerOfflineCapMs)} while you are away.`,
    }),
  },
};

const offerOf = (id: OfferId, content: Content): Offer => {
  const { productId, text } = MILESTONES[id];
  return { id, productId, ...text(content) };
};

export function reachedOffers(state: GameState, content: Content): readonly Offer[] {
  const { answered, quietUntilMs } = state.offers;
  if (!isTutorialFinished(state.tutorial) || state.clock.simulationMs < quietUntilMs) return [];
  return OFFERS.filter(
    (id) => !answered.includes(id) && MILESTONES[id].reached(state, content),
  ).map((id) => offerOf(id, content));
}

export function listedOffer(
  offers: readonly Offer[],
  { shelf }: StorefrontState,
): ListedOffer | undefined {
  const products = shelf.status === 'listed' ? shelf.products : [];
  return offers.flatMap((offer) => {
    const product = products.find(({ productId }) => productId === offer.productId);
    return product === undefined ? [] : [{ ...offer, price: product.displayPrice }];
  })[0];
}
