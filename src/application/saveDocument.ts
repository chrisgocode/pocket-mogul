import type { Listing } from '@/domain/business/listingState';
import type { ActivityKind, ActivityLog } from '@/domain/activity';
import { NO_STAFF, type StaffCounts } from '@/domain/business/definition';
import {
  NO_INCIDENT,
  NO_INSURANCE,
  type ActiveIncident,
  type Insurance,
  type OwnedBusiness,
} from '@/domain/business/owned';
import {
  loadedMechanicFields,
  savedMechanics,
  withoutMechanicFields,
  type MechanicField,
  type SavedMechanics,
} from './mechanicSaves';
import type {
  AbsenceIncident,
  GameState,
  PendingReturnSummary,
  ReturnSummary,
} from '@/domain/gameState';

export type SavedRisks = { readonly insurance: Insurance; readonly incident: ActiveIncident };

type SavedBusiness = Omit<
  OwnedBusiness,
  MechanicField | 'staff' | 'insurance' | 'incident' | 'listing'
>;

type SavedReturnSummary =
  | { readonly status: 'none' }
  | { readonly status: 'pending'; readonly summary: Omit<ReturnSummary, 'incidents'> };

type SavedActivity = Omit<ActivityLog, 'lifetime'> & {
  readonly lifetime: Omit<ActivityLog['lifetime'], 'byKind'> & {
    readonly byKind: Readonly<
      Record<Exclude<ActivityKind, 'incident' | 'ranking' | 'decision'>, number>
    >;
  };
};

export type SaveDocument = Omit<GameState, 'businesses' | 'returnSummary' | 'activity'> &
  SavedMechanics & {
    readonly businesses: readonly SavedBusiness[];
    readonly returnSummary: SavedReturnSummary;
    readonly activity: SavedActivity;
    readonly listings: Readonly<Record<string, SavedListing>>;
    readonly listedPayoutRemainders: Readonly<Record<string, number>>;
    readonly staffing: Readonly<Record<string, StaffCounts>>;
    readonly risks: Readonly<Record<string, SavedRisks>>;
    readonly absenceIncidents: readonly AbsenceIncident[];
    readonly incidentEntries: number;
    readonly rankingEntries: number;
    readonly decisionEntries: number;
  };

function savedReturnSummary(pending: PendingReturnSummary): SavedReturnSummary {
  if (pending.status === 'none') return pending;
  const { incidents: _incidents, ...summary } = pending.summary;
  return { status: 'pending', summary };
}

function savedActivity(activity: ActivityLog): SavedActivity {
  const {
    incident: _incident,
    ranking: _ranking,
    decision: _decision,
    ...byKind
  } = activity.lifetime.byKind;
  return { ...activity, lifetime: { ...activity.lifetime, byKind } };
}

type SavedListing =
  | Extract<Listing, { status: 'private' }>
  | Omit<Extract<Listing, { status: 'listed' }>, 'payoutShareRemainder'>;

function savedListing(listing: Listing): SavedListing {
  if (listing.status === 'private') return listing;
  const { payoutShareRemainder: _remainder, ...saved } = listing;
  return saved;
}

function loadedListing(saved: SavedListing | undefined, remainder: number | undefined): Listing {
  if (saved === undefined || saved.status === 'private') return { status: 'private' };
  return { ...saved, payoutShareRemainder: remainder ?? 0 };
}

const listedPayoutRemainders = (businesses: readonly OwnedBusiness[]) =>
  Object.fromEntries(
    businesses.flatMap(({ definitionId, listing }) =>
      listing.status === 'listed' ? [[definitionId, listing.payoutShareRemainder]] : [],
    ),
  );

const byBusiness = <Value>(
  businesses: readonly OwnedBusiness[],
  pick: (business: OwnedBusiness) => Value,
) => Object.fromEntries(businesses.map((business) => [business.definitionId, pick(business)]));

export function toSaveDocument(state: GameState): SaveDocument {
  const { businesses, returnSummary, activity } = state;
  return {
    ...state,
    businesses: businesses.map(
      ({ staff: _staff, insurance: _insurance, incident: _incident, listing: _listing, ...rest }) =>
        withoutMechanicFields(rest),
    ),
    returnSummary: savedReturnSummary(returnSummary),
    activity: savedActivity(activity),
    listings: byBusiness(businesses, (business) => savedListing(business.listing)),
    listedPayoutRemainders: listedPayoutRemainders(businesses),
    staffing: byBusiness(businesses, (business) => business.staff),
    risks: byBusiness(businesses, ({ insurance, incident }) => ({ insurance, incident })),
    ...savedMechanics(businesses),
    absenceIncidents: returnSummary.status === 'pending' ? returnSummary.summary.incidents : [],
    incidentEntries: activity.lifetime.byKind.incident,
    rankingEntries: activity.lifetime.byKind.ranking,
    decisionEntries: activity.lifetime.byKind.decision,
  };
}

function loadedBusiness(saved: SavedBusiness, document: SaveDocument): OwnedBusiness {
  const risks = document.risks[saved.definitionId];
  return {
    ...saved,
    staff: document.staffing[saved.definitionId] ?? NO_STAFF,
    insurance: risks?.insurance ?? NO_INSURANCE,
    incident: risks?.incident ?? NO_INCIDENT,
    listing: loadedListing(
      document.listings[saved.definitionId],
      document.listedPayoutRemainders[saved.definitionId],
    ),
    ...loadedMechanicFields(saved.definitionId, document),
  };
}

function loadedReturnSummary(document: SaveDocument): PendingReturnSummary {
  const { returnSummary, absenceIncidents } = document;
  if (returnSummary.status === 'none') return returnSummary;
  return { status: 'pending', summary: { ...returnSummary.summary, incidents: absenceIncidents } };
}

function loadedActivity(document: SaveDocument): ActivityLog {
  const { activity, incidentEntries, rankingEntries, decisionEntries } = document;
  const byKind = {
    ...activity.lifetime.byKind,
    incident: incidentEntries,
    ranking: rankingEntries,
    decision: decisionEntries,
  };
  return { ...activity, lifetime: { ...activity.lifetime, byKind } };
}

export function fromSaveDocument(document: SaveDocument): GameState {
  const {
    listings: _listings,
    listedPayoutRemainders: _listedPayoutRemainders,
    staffing: _staffing,
    risks: _risks,
    absenceIncidents: _absenceIncidents,
    incidentEntries: _incidentEntries,
    rankingEntries: _rankingEntries,
    decisionEntries: _decisionEntries,
    ...rest
  } = document;
  return {
    ...withoutMechanicFields(rest),
    businesses: document.businesses.map((saved) => loadedBusiness(saved, document)),
    returnSummary: loadedReturnSummary(document),
    activity: loadedActivity(document),
  };
}
