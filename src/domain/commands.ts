import type { BuyMogulCompany } from './acquisitionOrders';
import type { BusinessTrack, IncidentCategory, PriceLevel, StaffRole } from './business/definition';
import type { AirlineCommand } from './business/airlineOrders';
import type { SpaceCommand } from './business/spaceOrders';
import type { BakeryCommand } from './business/bakeryOrders';
import type { AnswerDilemma } from './business/dilemmaCommands';
import type { AcceptInvestor, BuyOutInvestor } from './business/investorCommands';
import type { OptionalPackage } from './business/carWashRules';
import type { CoffeeKioskCommand } from './business/coffeeKioskOrders';
import type { FoodCartCommand } from './business/foodCartOrders';
import type { FactoryCommand } from './business/factoryOrders';
import type { GymCommand } from './business/gymOrders';
import type { HotelCommand } from './business/hotelOrders';
import type { LaundromatCommand } from './business/laundromatOrders';
import type { RestockTarget } from './business/vendingCommands';
import type { StockMix, VendingLocation } from './business/vendingRules';
import type { CoachMark } from './coachMarks';
import type { CollectionCommand } from './collection/orders';
import type { AnswerDownturn } from './downturnRules';
import type { GameState } from './gameState';
import type { ClaimAdReward } from './adRewards';
import type { ActivateBoost, RecordAdReward } from './boost';
import type { ClaimBriefing } from './briefing';
import type { ClaimComeback } from './comebackRules';
import type { ClaimCalendarDay } from './loginCalendarRules';
import type { ReminderCommand } from './reminders';
import type { ClaimGoals } from './goalRewards';
import type { AnswerOffer } from './offers';
import type { DismissRichListNews } from './richList';
import type { GameErrorCode } from './gameErrors';
import type { MoneyCents, QuantityMicrounits } from './money';
import type { AccountantCommand } from './accountantRules';
import type { ChooseSpecialization } from './business/specializationRules';
import type { PriceAlertCommand } from './priceAlertRules';
import type { PropertyTrack } from './propertyQuotes';
import type { SettingsChange } from './settings';
import type { TradeSide } from './tradeQuotes';
import type { SetWatchlist } from './trades';

export type { GameErrorCode } from './gameErrors';

export type TapBatch = {
  readonly type: 'TapBatch';
  readonly taps: number;
  readonly boosted?: boolean;
};

export type UpgradeWallet = { readonly type: 'UpgradeWallet'; readonly fromLevel: number };

export type BuyBusiness = { readonly type: 'BuyBusiness'; readonly businessId: string };

export type BuyUnit = {
  readonly type: 'BuyUnit';
  readonly businessId: string;
  readonly fromUnits: number;
};

export type UpgradeBusiness = {
  readonly type: 'UpgradeBusiness';
  readonly businessId: string;
  readonly track: BusinessTrack;
  readonly fromLevel: number;
};

export type SetPriceLevel = {
  readonly type: 'SetPriceLevel';
  readonly businessId: string;
  readonly priceLevel: PriceLevel;
};

export type HireStaff = {
  readonly type: 'HireStaff';
  readonly businessId: string;
  readonly role: StaffRole;
  readonly fromCount: number;
};

export type FireStaff = {
  readonly type: 'FireStaff';
  readonly businessId: string;
  readonly role: StaffRole;
  readonly fromCount: number;
};

export type UpgradeStage = {
  readonly type: 'UpgradeStage';
  readonly businessId: string;
  readonly fromStage: number;
};

export type SetInsurance = {
  readonly type: 'SetInsurance';
  readonly businessId: string;
  readonly category: IncidentCategory;
  readonly insured: boolean;
};

export type MoveVendingMachine = {
  readonly type: 'MoveVendingMachine';
  readonly businessId: string;
  readonly from: VendingLocation;
  readonly to: VendingLocation;
};

export type SetVendingMix = {
  readonly type: 'SetVendingMix';
  readonly businessId: string;
  readonly location: VendingLocation;
  readonly mix: StockMix;
};

export type RestockVending = {
  readonly type: 'RestockVending';
  readonly businessId: string;
  readonly location: RestockTarget;
};

export type InstallCardReaders = {
  readonly type: 'InstallCardReaders';
  readonly businessId: string;
};

export type SetWashPackage = {
  readonly type: 'SetWashPackage';
  readonly businessId: string;
  readonly washPackage: OptionalPackage;
  readonly offered: boolean;
};

export type SetMembershipPrice = {
  readonly type: 'SetMembershipPrice';
  readonly businessId: string;
  readonly priceLevel: PriceLevel;
};

export type SetMemberCap = {
  readonly type: 'SetMemberCap';
  readonly businessId: string;
  readonly capPercent: number;
};

export type InstallDetailing = {
  readonly type: 'InstallDetailing';
  readonly businessId: string;
};

export type AcceptContract = {
  readonly type: 'AcceptContract';
  readonly businessId: string;
  readonly offerId: string;
};

export type DeclineContract = {
  readonly type: 'DeclineContract';
  readonly businessId: string;
  readonly offerId: string;
};

export type InstallSortingHub = {
  readonly type: 'InstallSortingHub';
  readonly businessId: string;
};

export type MakeTakeoverOffer = {
  readonly type: 'MakeTakeoverOffer';
  readonly businessId: string;
  readonly rivalId: string;
  readonly amountCents: MoneyCents;
};

export type DismissCoachMark = { readonly type: 'DismissCoachMark'; readonly coachMark: CoachMark };

export type SetPayout = {
  readonly type: 'SetPayout';
  readonly businessId: string;
  readonly payoutPercent: number;
};

export type DepositToTreasury = {
  readonly type: 'DepositToTreasury';
  readonly businessId: string;
  readonly amountCents: MoneyCents;
};

export type WithdrawFromTreasury = {
  readonly type: 'WithdrawFromTreasury';
  readonly quotedRevision?: number;
  readonly businessId: string;
  readonly amountCents: MoneyCents;
};

export type SellBusiness = {
  readonly type: 'SellBusiness';
  readonly businessId: string;
  readonly quotedRevision?: number;
};

export type BuyProperty = { readonly type: 'BuyProperty'; readonly propertyId: string };

export type UpgradeProperty = {
  readonly type: 'UpgradeProperty';
  readonly propertyId: string;
  readonly track: PropertyTrack;
  readonly fromLevel: number;
};

export type SetRentalStatus = {
  readonly type: 'SetRentalStatus';
  readonly propertyId: string;
  readonly rented: boolean;
};

export type SellProperty = {
  readonly type: 'SellProperty';
  readonly propertyId: string;
  readonly quotedRevision?: number;
};

export type ExecuteTrade = {
  readonly type: 'ExecuteTrade';
  readonly assetId: string;
  readonly side: TradeSide;
  readonly quantity: QuantityMicrounits;
  readonly quotedTick: number;
  readonly quotedRevision?: number;
};

export type PinGoal = { readonly type: 'PinGoal'; readonly goalId: string | null };

export type AdvanceTime = { readonly type: 'AdvanceTime' };

export type SettleOffline = { readonly type: 'SettleOffline' };

export type UpdateSettings = { readonly type: 'UpdateSettings'; readonly change: SettingsChange };

export type SkipTutorial = { readonly type: 'SkipTutorial' };

export type AcknowledgeReturnSummary = { readonly type: 'AcknowledgeReturnSummary' };

export type GoPublic = {
  readonly type: 'GoPublic';
  readonly businessId: string;
  readonly floatPercent: number;
  readonly ticker: string;
};

export type GameCommand =
  | AnswerDilemma
  | AnswerDownturn
  | PriceAlertCommand
  | AccountantCommand
  | ChooseSpecialization
  | AcceptInvestor
  | BuyOutInvestor
  | {
      readonly type: 'FileTaxReturn';
      readonly returnId: number;
      readonly method: 'honest' | 'zero';
      readonly revision: number;
    }
  | { readonly type: 'PayTaxDebt'; readonly amountCents: MoneyCents }
  | GoPublic
  | TapBatch
  | UpgradeWallet
  | BuyBusiness
  | BuyUnit
  | UpgradeBusiness
  | SetPriceLevel
  | HireStaff
  | FireStaff
  | UpgradeStage
  | SetInsurance
  | MoveVendingMachine
  | SetVendingMix
  | RestockVending
  | InstallCardReaders
  | SetWashPackage
  | SetMembershipPrice
  | SetMemberCap
  | InstallDetailing
  | AcceptContract
  | DeclineContract
  | InstallSortingHub
  | FoodCartCommand
  | CoffeeKioskCommand
  | LaundromatCommand
  | BakeryCommand
  | GymCommand
  | HotelCommand
  | FactoryCommand
  | AirlineCommand
  | SpaceCommand
  | MakeTakeoverOffer
  | DismissCoachMark
  | SetPayout
  | DepositToTreasury
  | WithdrawFromTreasury
  | SellBusiness
  | BuyProperty
  | UpgradeProperty
  | SetRentalStatus
  | SellProperty
  | CollectionCommand
  | ExecuteTrade
  | SetWatchlist
  | RecordAdReward
  | ActivateBoost
  | PinGoal
  | ClaimGoals
  | ClaimBriefing
  | ClaimComeback
  | ClaimCalendarDay
  | ReminderCommand
  | ClaimAdReward
  | DismissRichListNews
  | AnswerOffer
  | BuyMogulCompany
  | AdvanceTime
  | SettleOffline
  | AcknowledgeReturnSummary
  | SkipTutorial
  | UpdateSettings;

export type CommandEnvelope = {
  readonly id: string;
  readonly command: GameCommand;
};

export type CommandResult =
  | { readonly ok: true; readonly state: GameState; readonly cashChangeCents: MoneyCents }
  | { readonly ok: false; readonly error: GameErrorCode };

export type CommandOutcome =
  | { readonly ok: true; readonly revision: number; readonly cashChangeCents: MoneyCents }
  | { readonly ok: false; readonly error: GameErrorCode };
