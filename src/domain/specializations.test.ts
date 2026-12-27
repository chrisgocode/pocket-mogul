import { climateBpsFor, withDownturnDay } from './downturns';
import type { Downturn, DownturnRules } from './downturnRules';
import { freshGameState, type GameState } from './gameState';
import { dollars, moneyCents, type MoneyCents } from './money';
import type { SpecializationPath, SpecializationRules } from './business/specializationRules';
import type { OwnedBusiness } from './business/owned';
import { applyChooseSpecialization } from './specializationCommands';
import { businessRules, ownedBusiness, vendingDefinition } from './testRules';

const DAY_MS = 600_000;
const rules: DownturnRules = {
  cycleDays: 100,
  startDays: [20, 60],
  lengthDays: [6, 10],
  slumpPercent: -25,
  cutCosts: { slumpPercent: -10, recoveryPercent: -5 },
  invest: { costDays: 2, recoveryPercent: 20, recoveryDays: 8 },
};
const specializations: SpecializationRules = {
  fromStage: 3,
  changeCostDays: 6,
  minCostPercent: 5,
  paths: {
    steady: { normalPercent: 5, slumpPercent: -15 },
    boom_and_bust: { normalPercent: 8, slumpPercent: -50 },
    recession_proof: { normalPercent: 2, slumpPercent: 25 },
  },
};
const economy = {
  rules,
  specializations,
  businesses: { catalog: [vendingDefinition], rules: businessRules },
};
const slump: Downturn = {
  status: 'slump',
  startDay: 120,
  endsDay: 128,
  investCents: dollars('10'),
  answer: 'none',
  recoveryDays: 0,
};

const owner = (change: Partial<OwnedBusiness> = {}, downturn?: Downturn): GameState => ({
  ...freshGameState({ saveId: 'paths', economyVersion: 3, wallMs: 0 }),
  businesses: [ownedBusiness('vending', { stage: 3, treasuryCents: dollars('5000'), ...change })],
  ...(downturn === undefined ? {} : { downturn }),
});
const choose = (state: GameState, path: SpecializationPath, costCents: MoneyCents) =>
  applyChooseSpecialization(state, { businessId: 'vending', path, costCents, economy });
const free = moneyCents(0);

describe('a business path (BUS26)', () => {
  it('sets profit in normal times, in a downturn, and with an answer given', () => {
    const calm: Downturn = { status: 'calm', endedDay: null };
    const climate = (path: SpecializationPath, downturn: Downturn) =>
      climateBpsFor(path, { downturn, economy });
    expect(climate('steady', calm)).toBe(10_500);
    expect(climate('boom_and_bust', slump)).toBe(5000);
    expect(climate('recession_proof', slump)).toBe(12_500);
    expect(climate('boom_and_bust', { ...slump, answer: 'cut_costs' })).toBe(6500);
    expect(climate('steady', { status: 'recovery', answer: 'invest', endsDay: 9 })).toBe(12_500);
    expect(climateBpsFor('none', { downturn: slump, economy })).toBe(7500);
  });

  it('is free the first time and applies at once', () => {
    expect(choose(owner(), 'steady', free)).toMatchObject({
      ok: true,
      state: {
        businesses: [
          { specialization: 'steady', climateBps: 10_500, treasuryCents: dollars('5000') },
        ],
      },
    });
    expect(choose(owner({}, slump), 'steady', free)).toMatchObject({
      state: { businesses: [{ climateBps: 8500 }] },
    });
  });

  it('charges the treasury for a change, at the amount shown', () => {
    const steady = owner({ specialization: 'steady' });
    expect(choose(steady, 'boom_and_bust', free)).toEqual({ ok: false, error: 'STALE_QUOTE' });
    expect(choose(steady, 'boom_and_bust', dollars('600'))).toMatchObject({
      ok: true,
      cashChangeCents: 0n,
      state: { businesses: [{ treasuryCents: dollars('4400') }] },
    });
    expect(
      choose(
        owner({ specialization: 'steady', treasuryCents: dollars('10') }),
        'boom_and_bust',
        dollars('600'),
      ),
    ).toEqual({ ok: false, error: 'INSUFFICIENT_TREASURY' });
  });

  it('waits for Regional', () => {
    expect(choose(owner({ stage: 2 }), 'steady', free)).toEqual({
      ok: false,
      error: 'SPECIALIZATION_LOCKED',
    });
  });

  it('gives each business its own climate when the downturn ends', () => {
    const state = {
      ...owner({}, slump),
      businesses: [
        ownedBusiness('vending', { specialization: 'steady', climateBps: 8500 }),
        ownedBusiness('car_wash', { climateBps: 7500 }),
      ],
      clock: { simulationMs: 128 * DAY_MS, lastWallCheckpointMs: 0 },
    };
    const after = withDownturnDay(state, economy);
    expect(after.downturn.status).toBe('calm');
    expect(after.businesses.map(({ climateBps }) => climateBps)).toEqual([10_500, 10_000]);
  });
});
