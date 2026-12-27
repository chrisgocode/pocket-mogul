import {
  applyBuyMogulCompany,
  settleAcquisitions,
  type Acquisition,
  type AcquisitionEconomy,
} from './acquisitions';
import { freshGameState, type GameState } from './gameState';
import { dollars, moneyCents } from './money';

const DAY_MS = 600_000;
const RULES = { priceBps: 2000, paybackMinutes: 600 };

const mogul = (id: string, fortune: string) => ({
  id,
  name: id,
  sector: 'Pickles',
  company: `${id} & Co.`,
  startCents: dollars(fortune),
  growthBps: 10,
  setbackPercent: 0,
  setbackBps: 0,
});

const ECONOMY: AcquisitionEconomy = {
  richList: { moguls: [mogul('big', '10,000'), mogul('small', '1,000')], dayMs: DAY_MS },
  rules: RULES,
};

const PLAYER: GameState = {
  ...freshGameState({ saveId: 'buyer', economyVersion: 2, wallMs: 0 }),
  cashCents: dollars('5,000'),
  peakNetWorthCents: dollars('5,000'),
  clock: { simulationMs: DAY_MS * 3, lastWallCheckpointMs: 0 },
  richList: {
    status: 'active',
    day: 3,
    fortunes: { big: dollars('10,000'), small: dollars('1,000') },
    passed: 1,
    mostPassed: 1,
    news: { status: 'none' },
  },
};

const buy = (state: GameState, mogulId = 'small', price = '200') =>
  applyBuyMogulCompany(state, { mogulId, priceCents: dollars(price), economy: ECONOMY });

describe('buying a mogul company (UX03e)', () => {
  it('takes a fifth of the fortune in cash and keeps the company', () => {
    expect(buy(PLAYER)).toMatchObject({
      ok: true,
      cashChangeCents: dollars('-200'),
      state: {
        cashCents: dollars('4,800'),
        acquisitions: [
          { mogulId: 'small', priceCents: dollars('200'), boughtDay: 3, remainder: 0 },
        ],
      },
    });
  });

  it('refuses a mogul the player has not passed', () => {
    expect(buy(PLAYER, 'big', '2,000')).toEqual({ ok: false, error: 'MOGUL_AHEAD' });
  });

  it('refuses a second purchase, a stale price, an unknown mogul and a short player', () => {
    const owned: Acquisition = {
      mogulId: 'small',
      priceCents: dollars('200'),
      boughtDay: 1,
      remainder: 0,
    };
    expect(buy({ ...PLAYER, acquisitions: [owned] })).toMatchObject({ error: 'ALREADY_OWNED' });
    expect(buy(PLAYER, 'small', '199')).toMatchObject({ error: 'STALE_QUOTE' });
    expect(buy(PLAYER, 'nobody')).toMatchObject({ error: 'UNKNOWN_ASSET' });
    expect(buy({ ...PLAYER, cashCents: dollars('10') })).toMatchObject({
      error: 'INSUFFICIENT_CASH',
    });
  });
});

describe('company income (UX03e)', () => {
  const held: Acquisition = {
    mogulId: 'small',
    priceCents: dollars('200'),
    boughtDay: 0,
    remainder: 0,
  };

  it('pays the price back over the payback time', () => {
    const settled = settleAcquisitions([held], { elapsedMs: 600 * 60_000, rules: RULES });
    expect(settled.earnedCents).toBe(moneyCents(33n * 600n));
  });

  it('pays the same in one stretch as in many', () => {
    const whole = settleAcquisitions([held], { elapsedMs: 60_000, rules: RULES });
    const pieces = Array.from({ length: 60 }).reduce<{
      acquisitions: readonly Acquisition[];
      earned: bigint;
    }>(
      (sum) => {
        const step = settleAcquisitions(sum.acquisitions, { elapsedMs: 1000, rules: RULES });
        return { acquisitions: step.acquisitions, earned: sum.earned + step.earnedCents };
      },
      { acquisitions: [held], earned: 0n },
    );
    expect(pieces.earned).toBe(whole.earnedCents);
    expect(pieces.acquisitions).toEqual(whole.acquisitions);
  });
});
