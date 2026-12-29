import { freshAdSchedule } from '@/domain/adSchedule';
import { dollars, quantityMicrounits } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

export const BASELINE_WALL_MS = 1_799_990_000_000;

const FIRST_TIER = 1;
const SECOND_TIER = 2;
const TWELVE_AND_A_HALF_SHARES = 12_500_000;

export const BASELINE_STATE = {
  tax: { status: 'notStarted' },
  shareholderPayouts: [],
  saveId: '4f6c2a9e-baseline',
  schemaVersion: 2,
  minReaderVersion: 2,
  economyVersion: 1,
  revision: 1842,
  cashCents: 1_208_925_819_614_629_174_706_176n,
  peakNetWorthCents: 1_208_925_819_614_629_174_956_176n,
  lifetimeTapEarningsCents: dollars('7315'),
  clock: { simulationMs: 86_400_000, lastWallCheckpointMs: BASELINE_WALL_MS },
  tap: { walletLevel: 7, totalAcceptedTaps: 48_211 },
  businesses: [
    ownedBusiness('vending', {
      stage: 1,
      units: 2,
      priceLevel: 'premium',
      levels: { quality: 1, efficiency: 0 },
      payoutPercent: 70,
      treasuryCents: dollars('123.45'),
      profitRemainder: 41_999,
      payoutRemainder: 30,
      status: 'open',
      purchasedDay: 6,
      capitalizedSpendCents: dollars('412.50'),
    }),
  ],
  properties: [
    {
      definitionId: 'studio',
      levels: { renovation: 1, furnishings: 0, systems: 0, expansion: 0 },
      rented: true,
      upgradeSpendCents: dollars('400'),
    },
  ],
  collectibles: [],
  showpiece: null,
  claimedGoals: [],
  briefing: { status: 'none' },
  richList: { status: 'none' },
  acquisitions: [],
  dilemmaAnswer: { status: 'none' },
  downturn: { status: 'calm', endedDay: null },
  priceAlerts: { waiting: [], reached: [], notifications: 'off' },
  accountant: { status: 'none', filings: [] },
  boardRemainders: {},
  offers: { longAbsence: 'none', answered: [], quietUntilMs: 0 },
  entitlements: {},
  adRewards: {
    dayKey: '',
    used: {},
    lotRedraws: { period: 0, count: 0 },
    offlineDouble: { status: 'none' },
  },
  income: {
    businessEarningsCents: dollars('9123.45'),
    rentRemainders: { studio: 12 },
    rentEarningsCents: dollars('50'),
    dividendEarningsCents: dollars('1.60'),
  },
  unlockedTiers: [FIRST_TIER, SECOND_TIER],
  returnSummary: { status: 'none' },
  market: { seed: '4f6c2a9e-baseline', tick: 1440, quotes: {}, candles: {} },
  tradingUnlocked: true,
  positions: [
    {
      instrumentId: 'wag',
      quantity: quantityMicrounits(TWELVE_AND_A_HALF_SHARES),
      remainingBasisCents: dollars('150'),
      realizedProfitCents: dollars('-2.50'),
    },
  ],
  dividendAccruals: [
    { instrumentId: 'wag', pendingCents: dollars('0.03'), entitlementNumerator: 900_000_000_000n },
  ],
  watchlist: ['prism'],
  reward: {
    boost: { status: 'active', grantId: 'grant-7', remainingMs: 41_250 },
    processedRewardIds: ['grant-6', 'grant-7'],
  },
  goals: { completed: [{ goalId: 'first_business', simulationMs: 3_600_000 }], pinnedGoalId: null },
  activity: {
    open: null,
    lifetime: {
      entries: 0,
      byKind: {
        earnings: 0,
        purchase: 0,
        sale: 0,
        upgrade: 0,
        improvement: 0,
        treasury: 0,
        closure: 0,
        decision: 0,
        incident: 0,
        rental: 0,
        trade: 0,
        dividend: 0,
        ranking: 0,
        offline: 0,
      },
      spentCents: dollars('0'),
      proceedsCents: dollars('0'),
    },
  },
  tutorial: { completedSteps: ['tap', 'upgradeWallet', 'buyBusiness'], explanations: 'shown' },
  settings: { sound: 'on', haptics: 'on', reducedMotion: 'system', numberFormatting: 'compact' },
  adSchedule: freshAdSchedule(),
  seenCoachMarks: [],
  comeback: { gift: { status: 'none' }, boost: { status: 'none' } },
  loginCalendar: { claims: 0, lastClaimDayKey: '' },
  reminders: {
    ask: 'waiting',
    switches: { earnings: 'off', lots: 'off', calendar: 'off', comeback: 'off' },
    plannedWallMs: [],
  },
};
