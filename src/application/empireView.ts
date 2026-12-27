import type { Business, Content } from '@/content';
import { findBusiness } from '@/domain/business/definition';
import { LISTING_STAGE, SHARE_PERCENT } from '@/domain/business/listingState';
import type { OwnedBusiness } from '@/domain/business/owned';
import { valuationCents } from '@/domain/business/valuation';
import type { MoneyCents } from '@/domain/money';
import { sortedBy } from '@/domain/sortedBy';

import { affordability } from './affordability';
import { selectCashCents, stateWithUnsavedIncome } from './cashView';
import { businessEconomy } from './economy';
import type { GameSnapshot } from './game';
import { selectSynergies, type SynergyView } from './synergyView';

export type EmpireSynergy = SynergyView & { readonly businessName: string };

export type EmpirePartner = {
  readonly business: Business;
  readonly availability: 'locked' | 'affordable' | 'short';
  readonly synergies: readonly EmpireSynergy[];
};

export type EmpireCompany = {
  readonly businessId: string;
  readonly name: string;
  readonly valuationCents: MoneyCents;
} & (
  | { readonly status: 'ready' }
  | { readonly status: 'closed' }
  | { readonly status: 'growing'; readonly stage: number; readonly stagesToGo: number }
  | { readonly status: 'public'; readonly ticker: string; readonly heldPercent: number }
);

export type EmpireView = {
  readonly runningCount: number;
  readonly linkCount: number;
  readonly held: readonly EmpireSynergy[];
  readonly partners: readonly EmpirePartner[];
  readonly later: readonly EmpireSynergy[];
  readonly companies: readonly EmpireCompany[];
};

type SynergyLink = Content['synergies']['links'][number];

type EmpireContext = {
  readonly content: Content;
  readonly businesses: readonly OwnedBusiness[];
  readonly cashCents: MoneyCents;
  readonly unlockedTiers: readonly number[];
};

function heldSynergies({ content, businesses }: EmpireContext): EmpireSynergy[] {
  const ownedIds = businesses.map((owned) => owned.definitionId);
  return businesses.flatMap((owned) => {
    const businessName = nameOf(content, owned.definitionId);
    return selectSynergies(owned, { content, ownedIds })
      .filter((synergy) => synergy.status !== 'locked')
      .map((synergy) => Object.assign({ businessName }, synergy));
  });
}

function nameOf(content: Content, businessId: string): string {
  return content.businesses.find((business) => business.id === businessId)?.name ?? businessId;
}

function availabilityOf(business: Business, context: EmpireContext): EmpirePartner['availability'] {
  if (!context.unlockedTiers.includes(business.tier)) return 'locked';
  return affordability(business.price, context.cashCents).affordable ? 'affordable' : 'short';
}

function lockedSynergy(link: SynergyLink, content: Content): EmpireSynergy {
  const { id, name, note, effect, percent, businessId, partnerId } = link;
  return {
    id,
    name,
    note,
    effect,
    percent,
    status: 'locked',
    businessName: nameOf(content, businessId),
    partnerName: nameOf(content, partnerId),
  };
}

function partnersOf(ownedIds: readonly string[], context: EmpireContext): EmpirePartner[] {
  const { content } = context;
  return content.businesses
    .filter((business) => !ownedIds.includes(business.id))
    .map((business) => ({
      business,
      availability: availabilityOf(business, context),
      synergies: content.synergies.links
        .filter(
          ({ businessId, partnerId }) =>
            (businessId === business.id && ownedIds.includes(partnerId)) ||
            (partnerId === business.id && ownedIds.includes(businessId)),
        )
        .map((link) => lockedSynergy(link, content)),
    }))
    .filter((partner) => partner.synergies.length > 0);
}

function laterSynergies(ownedIds: readonly string[], content: Content): EmpireSynergy[] {
  return content.synergies.links
    .filter(
      ({ businessId, partnerId }) =>
        !ownedIds.includes(businessId) && !ownedIds.includes(partnerId),
    )
    .map((link) => lockedSynergy(link, content));
}

function companyOf(owned: OwnedBusiness, content: Content): EmpireCompany[] {
  const { catalog, rules } = businessEconomy(content);
  const definition = findBusiness(catalog, owned.definitionId);
  if (definition === undefined) return [];
  const company = {
    businessId: owned.definitionId,
    name: nameOf(content, owned.definitionId),
    valuationCents: valuationCents(owned, { definition, rules }),
  };
  if (owned.listing.status === 'listed') {
    const heldPercent = Number(owned.listing.sharesHeld / SHARE_PERCENT);
    return [{ ...company, status: 'public', ticker: owned.listing.ticker, heldPercent }];
  }
  if (owned.stage < LISTING_STAGE) {
    const stagesToGo = LISTING_STAGE - owned.stage;
    return [{ ...company, status: 'growing', stage: owned.stage, stagesToGo }];
  }
  return owned.status === 'closed'
    ? [{ ...company, status: 'closed' }]
    : [{ ...company, status: 'ready' }];
}

export function selectEmpire(snapshot: GameSnapshot, content: Content): EmpireView {
  const state = stateWithUnsavedIncome(snapshot, content);
  const context: EmpireContext = {
    content,
    businesses: state.businesses,
    cashCents: selectCashCents(snapshot, content),
    unlockedTiers: state.unlockedTiers,
  };
  const ownedIds = state.businesses.map((owned) => owned.definitionId);
  const held = heldSynergies(context);
  return {
    runningCount: held.filter((synergy) => synergy.status !== 'starting').length,
    linkCount: content.synergies.links.length,
    held,
    partners: partnersOf(ownedIds, context),
    later: laterSynergies(ownedIds, content),
    companies: sortedBy(
      state.businesses.flatMap((owned) => companyOf(owned, content)),
      (company, other) => company.valuationCents > other.valuationCents,
    ),
  };
}
