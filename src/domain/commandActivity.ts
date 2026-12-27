import type { ActivityEvent } from './activity';
import type { GameCommand } from './commands';
import type { GameState } from './gameState';
import { moneyCents, type MoneyCents } from './money';

type Change = {
  readonly before: GameState;
  readonly after: GameState;
  readonly cashChangeCents: MoneyCents;
};

type CommandsByType = { [Type in GameCommand['type']]: Extract<GameCommand, { type: Type }> };

type Describers = {
  readonly [Type in keyof CommandsByType]?: (
    command: CommandsByType[Type],
    change: Change,
  ) => ActivityEvent | undefined;
};

function treasuryOf(state: GameState, businessId: string): bigint {
  return state.businesses.find((owned) => owned.definitionId === businessId)?.treasuryCents ?? 0n;
}

function treasuryChange(change: Change, businessId: string): MoneyCents {
  return moneyCents(treasuryOf(change.after, businessId) - treasuryOf(change.before, businessId));
}

function realizedOf(state: GameState, assetId: string): bigint {
  return state.positions.find((held) => held.instrumentId === assetId)?.realizedProfitCents ?? 0n;
}

const DESCRIBERS: Describers = {
  UpgradeWallet: (command, { cashChangeCents }) => ({
    kind: 'upgrade',
    target: 'wallet',
    assetId: 'wallet',
    track: 'wallet',
    level: command.fromLevel + 1,
    cashChangeCents,
  }),
  BuyBusiness: (command, { cashChangeCents }) => ({
    kind: 'purchase',
    asset: 'business',
    assetId: command.businessId,
    cashChangeCents,
  }),
  BuyUnit: (command, change) => ({
    kind: 'improvement',
    assetId: command.businessId,
    track: 'units',
    level: command.fromUnits + 1,
    treasuryChangeCents: treasuryChange(change, command.businessId),
  }),
  UpgradeBusiness: (command, change) => ({
    kind: 'improvement',
    assetId: command.businessId,
    track: command.track,
    level: command.fromLevel + 1,
    treasuryChangeCents: treasuryChange(change, command.businessId),
  }),
  HireStaff: (command, change) => ({
    kind: 'improvement',
    assetId: command.businessId,
    track: command.role,
    level: command.fromCount + 1,
    treasuryChangeCents: treasuryChange(change, command.businessId),
  }),
  FireStaff: (command, change) => ({
    kind: 'improvement',
    assetId: command.businessId,
    track: command.role,
    level: command.fromCount - 1,
    treasuryChangeCents: treasuryChange(change, command.businessId),
  }),
  AnswerDilemma: (command, change) => ({
    kind: 'decision',
    decision: 'dilemma',
    assetId: command.businessId,
    treasuryChangeCents: treasuryChange(change, command.businessId),
    cashChangeCents: change.cashChangeCents,
  }),
  AnswerDownturn: ({ answer }, { cashChangeCents }) =>
    answer === 'ride_out'
      ? undefined
      : {
          kind: 'decision',
          decision: `downturn_${answer}`,
          assetId: 'downturn',
          treasuryChangeCents: moneyCents(0),
          cashChangeCents,
        },
  ChooseSpecialization: (command, change) => ({
    kind: 'decision',
    decision: 'specialization',
    assetId: command.businessId,
    treasuryChangeCents: treasuryChange(change, command.businessId),
    cashChangeCents: change.cashChangeCents,
  }),
  AcceptInvestor: (command, change) => ({
    kind: 'decision',
    decision: 'investor_in',
    assetId: command.businessId,
    treasuryChangeCents: treasuryChange(change, command.businessId),
    cashChangeCents: change.cashChangeCents,
  }),
  BuyOutInvestor: (command, change) => ({
    kind: 'decision',
    decision: 'investor_out',
    assetId: command.businessId,
    treasuryChangeCents: treasuryChange(change, command.businessId),
    cashChangeCents: change.cashChangeCents,
  }),
  UpgradeStage: (command, change) => ({
    kind: 'improvement',
    assetId: command.businessId,
    track: 'stage',
    level: command.fromStage + 1,
    treasuryChangeCents: treasuryChange(change, command.businessId),
  }),
  DepositToTreasury: (command, { cashChangeCents }) => ({
    kind: 'treasury',
    assetId: command.businessId,
    cashChangeCents,
  }),
  WithdrawFromTreasury: (command, { cashChangeCents }) => ({
    kind: 'treasury',
    assetId: command.businessId,
    cashChangeCents,
  }),
  SellBusiness: (command, { cashChangeCents }) => ({
    kind: 'sale',
    asset: 'business',
    assetId: command.businessId,
    cashChangeCents,
  }),
  BuyProperty: (command, { cashChangeCents }) => ({
    kind: 'purchase',
    asset: 'property',
    assetId: command.propertyId,
    cashChangeCents,
  }),
  UpgradeProperty: (command, { cashChangeCents }) => ({
    kind: 'upgrade',
    target: 'property',
    assetId: command.propertyId,
    track: command.track,
    level: command.fromLevel + 1,
    cashChangeCents,
  }),
  SetRentalStatus: (command) => ({
    kind: 'rental',
    assetId: command.propertyId,
    rented: command.rented,
  }),
  SellProperty: (command, { cashChangeCents }) => ({
    kind: 'sale',
    asset: 'property',
    assetId: command.propertyId,
    cashChangeCents,
  }),
  BuyMogulCompany: (command, { cashChangeCents }) => ({
    kind: 'purchase',
    asset: 'company',
    assetId: command.mogulId,
    cashChangeCents,
  }),
  BuyCollectible: (command, { cashChangeCents }) => ({
    kind: 'purchase',
    asset: 'collectible',
    assetId: command.pieceId,
    cashChangeCents,
  }),
  SellCollectible: (command, { cashChangeCents }) => ({
    kind: 'sale',
    asset: 'collectible',
    assetId: command.pieceId,
    cashChangeCents,
  }),
  ExecuteTrade: (command, { before, after, cashChangeCents }) => ({
    kind: 'trade',
    side: command.side,
    assetId: command.assetId,
    quantity: command.quantity,
    cashChangeCents,
    realizedProfitCents: moneyCents(
      realizedOf(after, command.assetId) - realizedOf(before, command.assetId),
    ),
  }),
};

function describe<Type extends keyof CommandsByType>(
  command: { type: Type; payload: CommandsByType[Type] },
  change: Change,
): ActivityEvent | undefined {
  const describer = DESCRIBERS[command.type];
  return describer?.(command.payload, change);
}

export function commandActivity(command: GameCommand, change: Change): readonly ActivityEvent[] {
  const event = describe({ type: command.type, payload: command }, change);
  return event === undefined ? [] : [event];
}
