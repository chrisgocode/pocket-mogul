import type { Content } from '@/content';
import type { ActivityEntry, ActivityEvent, ActivityKind, Decision } from '@/domain/activity';
import { formatMoneyExact, formatQuantity, moneyCents, type MoneyCents } from '@/domain/money';

import { durationText, gameClockText } from './clockText';
import { incidentStrikeText } from './incidentText';
import { rankingText } from './richListView';

export type ActivityRow = {
  readonly key: string;
  readonly title: string;
  readonly detail: string;
  readonly cashChangeCents: MoneyCents | undefined;
};

type Described = Omit<ActivityRow, 'key' | 'detail'> & { readonly detail?: string };

type EventOf<Kind extends ActivityKind> = Extract<ActivityEvent, { kind: Kind }>;

type Describers = {
  readonly [Kind in ActivityKind]: (event: EventOf<Kind>, content: Content) => Described;
};

const TRACK_NAMES: Readonly<Record<string, string>> = {
  quality: 'Quality',
  efficiency: 'Efficiency',
  renovation: 'Renovation',
  furnishings: 'Furnishings',
  systems: 'Building Systems',
  expansion: 'Expansion',
};

function assetName(content: Content, assetId: string): string {
  const named = [
    ...content.businesses,
    ...content.properties,
    ...content.stocks,
    ...content.coins,
    ...content.collection.pieces,
    ...content.moguls.map(({ id, company }) => ({ id, name: company })),
  ];
  return named.find((listed) => listed.id === assetId)?.name ?? assetId;
}

function tickerOf(content: Content, assetId: string): string {
  const listed = [...content.stocks, ...content.coins].find((asset) => asset.id === assetId);
  return listed?.ticker ?? assetId;
}

const amountParts = (parts: readonly { label: string; cents: bigint }[]) =>
  parts
    .filter((part) => part.cents > 0n)
    .map((part) => `${part.label} ${formatMoneyExact(moneyCents(part.cents))}`);

function upgradeTitle(event: EventOf<'upgrade'>, content: Content): string {
  if (event.target === 'wallet') return `Wallet upgraded to level ${event.level}`;
  const name = assetName(content, event.assetId);
  return `${name} ${TRACK_NAMES[event.track] ?? event.track} to level ${event.level}`;
}

const STAGE_NAMES = ['Startup', 'Local', 'Regional', 'National', 'Global'];

const STAFF_TITLES: Readonly<Record<string, string>> = {
  operations: 'operations staff',
  sales: 'sales staff',
  manager: 'manager',
};

function staffTitle(name: string, event: EventOf<'improvement'>): string | undefined {
  const role = STAFF_TITLES[event.track];
  if (role === undefined) return undefined;
  const plural = event.track === 'manager' && event.level !== 1 ? 's' : '';
  return `${name} now has ${event.level} ${role}${plural}`;
}

function improvementTitle(event: EventOf<'improvement'>, content: Content): string {
  const name = assetName(content, event.assetId);
  if (event.track === 'units') return `${name} grew to ${event.level} units`;
  if (event.track === 'stage') {
    return `${name} grew to ${STAGE_NAMES[event.level - 1] ?? `stage ${event.level}`}`;
  }
  const staff = staffTitle(name, event);
  if (staff !== undefined) return staff;
  return `${name} ${TRACK_NAMES[event.track] ?? event.track} to level ${event.level}`;
}

function fromTreasury(cents: MoneyCents): string {
  if (cents === 0n) return 'Nothing paid';
  if (cents > 0n) return `Added ${formatMoneyExact(cents)} to its treasury`;
  return `Paid ${formatMoneyExact(moneyCents(0n - cents))} from its treasury`;
}

const DECISION_TITLES: Readonly<Record<Decision, (name: string) => string>> = {
  dilemma: (name) => `You made a call at ${name}`,
  investor_in: (name) => `${name} took on an investor`,
  investor_out: (name) => `Bought out the investor in ${name}`,
  downturn_cut_costs: () => 'Cut costs for the downturn',
  downturn_invest: () => 'Invested through the downturn',
};

const DESCRIBERS: Describers = {
  earnings: (event) => {
    const taps = event.taps === 1 ? '1 tap' : `${event.taps} taps`;
    const parts = amountParts([
      { label: 'Businesses', cents: event.businessCents },
      { label: 'Rent', cents: event.rentCents },
    ]);
    return {
      title: 'Earnings',
      detail: [
        ...(event.taps > 0 ? [`${taps} ${formatMoneyExact(event.tapCents)}`] : []),
        ...parts,
      ].join(' · '),
      cashChangeCents: moneyCents(event.tapCents + event.businessCents + event.rentCents),
    };
  },
  purchase: (event, content) => ({
    title: `Bought ${assetName(content, event.assetId)}`,
    cashChangeCents: event.cashChangeCents,
  }),
  sale: (event, content) => ({
    title: `Sold ${assetName(content, event.assetId)}`,
    cashChangeCents: event.cashChangeCents,
  }),
  upgrade: (event, content) => ({
    title: upgradeTitle(event, content),
    cashChangeCents: event.cashChangeCents,
  }),
  improvement: (event, content) => ({
    title: improvementTitle(event, content),
    detail: fromTreasury(event.treasuryChangeCents),
    cashChangeCents: undefined,
  }),
  treasury: (event, content) => ({
    title: `${event.cashChangeCents < 0n ? 'Deposited into' : 'Withdrew from'} ${assetName(content, event.assetId)}`,
    cashChangeCents: event.cashChangeCents,
  }),
  closure: (event, content) => ({
    title: `${assetName(content, event.assetId)} closed`,
    detail: 'Its treasury ran out. Deposit cash to reopen it.',
    cashChangeCents: undefined,
  }),
  incident: (event, content) => ({
    ...incidentStrikeText(content, {
      ...event,
      businessId: event.assetId,
      treasuryLossCents: moneyCents(0n - event.treasuryChangeCents),
    }),
    cashChangeCents: undefined,
  }),
  decision: (event, content) => ({
    title: DECISION_TITLES[event.decision](assetName(content, event.assetId)),
    ...(event.cashChangeCents === 0n
      ? { detail: fromTreasury(event.treasuryChangeCents), cashChangeCents: undefined }
      : { cashChangeCents: event.cashChangeCents }),
  }),
  rental: (event, content) => ({
    title: `${event.rented ? 'Rented out' : 'Stopped renting'} ${assetName(content, event.assetId)}`,
    cashChangeCents: undefined,
  }),
  trade: (event, content) => ({
    title: `${event.side === 'buy' ? 'Bought' : 'Sold'} ${formatQuantity(event.quantity)} ${tickerOf(content, event.assetId)}`,
    ...(event.side === 'sell'
      ? { detail: `Realized ${formatMoneyExact(event.realizedProfitCents)}` }
      : {}),
    cashChangeCents: event.cashChangeCents,
  }),
  dividend: (event) => ({ title: 'Dividends paid', cashChangeCents: event.cashChangeCents }),
  ranking: (event, content) => ({ title: rankingText(event, content), cashChangeCents: undefined }),
  offline: (event, content) => ({
    title: 'Offline earnings',
    detail: [
      `${durationText(event.creditedMs)} credited`,
      ...amountParts([
        { label: 'Businesses', cents: event.earnings.businesses },
        { label: 'Rent', cents: event.earnings.rent },
        { label: 'Dividends', cents: event.earnings.dividends },
      ]),
      ...event.closures.map((assetId) => `${assetName(content, assetId)} closed`),
    ].join(' · '),
    cashChangeCents: moneyCents(
      event.earnings.businesses + event.earnings.rent + event.earnings.dividends,
    ),
  }),
};

function describe<Kind extends ActivityKind>(event: EventOf<Kind>, content: Content): Described {
  const describer: (event: EventOf<Kind>, content: Content) => Described = DESCRIBERS[event.kind];
  return describer(event, content);
}

export function activityRow(entry: ActivityEntry, content: Content): ActivityRow {
  const described = describe(entry, content);
  const when = gameClockText(entry.simulationMs);
  return {
    key: String(entry.sequence),
    title: described.title,
    detail: described.detail === undefined ? when : `${when} · ${described.detail}`,
    cashChangeCents: described.cashChangeCents,
  };
}
