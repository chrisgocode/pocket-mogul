import { cashPerMinuteCents } from './business/core';
import type { OwnedBusiness } from './business/owned';
import type { CommandResult } from './commands';
import type { DownturnAnswer, DownturnRules } from './downturnRules';
import { applyAnswerDownturn, slumpStarting, withDownturnDay } from './downturns';
import { freshGameState, type GameState } from './gameState';
import { dollars, moneyCents } from './money';
import { businessRules, ownedBusiness, vendingDefinition } from './testRules';

const DAY_MS = 600_000;
const definition = { ...vendingDefinition, incidents: [] };
const pricing = { definition, rules: businessRules };
const rules: DownturnRules = {
  cycleDays: 100,
  startDays: [20, 60],
  lengthDays: [6, 10],
  slumpPercent: -25,
  cutCosts: { slumpPercent: -10, recoveryPercent: -5 },
  invest: { costDays: 2, recoveryPercent: 20, recoveryDays: 8 },
};
const economy = { rules, businesses: { catalog: [definition], rules: businessRules } };

const start: GameState = {
  ...freshGameState({ saveId: 'downturns', economyVersion: 3, wallMs: 0 }),
  cashCents: dollars('10,000'),
  businesses: [ownedBusiness('vending')],
};
const schedule = { seed: start.market.seed, rules };
const days = Array.from({ length: 1000 }, (_, day) => day);
const slumps = days.flatMap((day) => slumpStarting(day, schedule) ?? []);
const [first] = slumps as [(typeof slumps)[number]];

const onDay = (state: GameState, day: number) =>
  withDownturnDay({ ...state, clock: { ...state.clock, simulationMs: day * DAY_MS } }, economy);
const through = (state: GameState, from: number, to: number) =>
  days.slice(from, to + 1).reduce(onDay, state);
const answered = (state: GameState, answer: DownturnAnswer) =>
  applyAnswerDownturn(state, { answer, economy });
const stateAfter = (result: CommandResult) => (result.ok ? result.state : start);
const climateOf = ({ businesses }: GameState) => businesses.map((owned) => owned.climateBps);
const slumping = through(start, first.startDay, first.startDay);

describe('when a downturn comes (BUS25)', () => {
  it('comes once in every cycle after the first, and is over before the next', () => {
    expect(slumps).toHaveLength(9);
    expect(slumps.map(({ startDay }) => Math.floor(startDay / 100))).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ]);
    const lengths = slumps.map(({ startDay, endsDay }) => endsDay - startDay);
    expect(Math.min(...lengths)).toBeGreaterThanOrEqual(6);
    expect(Math.max(...lengths)).toBeLessThanOrEqual(10);
  });

  it('cuts the profit of every business and then lifts by itself, at no cost', () => {
    expect(climateOf(slumping)).toEqual([7500]);
    expect(cashPerMinuteCents(slumping.businesses[0]!, pricing)).toBe(
      moneyCents((cashPerMinuteCents(start.businesses[0]!, pricing) * 75n) / 100n),
    );
    const over = through(slumping, first.startDay + 1, first.endsDay);
    expect(over).toMatchObject({
      cashCents: start.cashCents,
      downturn: { status: 'calm', endedDay: first.endsDay },
    });
    expect(climateOf(over)).toEqual([10_000]);
  });

  it('never deepens a loss', () => {
    const losing: OwnedBusiness = ownedBusiness('vending', { priceLevel: 'luxury', units: 3 });
    const before = cashPerMinuteCents(losing, pricing);
    expect(cashPerMinuteCents({ ...losing, climateBps: 7500 }, pricing)).toBeLessThanOrEqual(
      before,
    );
  });

  it('does not start midway or without a profitable business', () => {
    expect(through(start, first.startDay + 1, first.endsDay).downturn.status).toBe('calm');
    const closed = { ...start, businesses: [ownedBusiness('vending', { status: 'closed' })] };
    expect(through(closed, first.startDay, first.startDay).downturn.status).toBe('calm');
  });
});

describe('answering a downturn (BUS25)', () => {
  it('softens the slump for a slower recovery of the same length when costs are cut', () => {
    const later = through(slumping, first.startDay + 1, first.startDay + 2);
    const cut = stateAfter(answered(later, 'cut_costs'));
    expect(cut.cashCents).toBe(start.cashCents);
    expect(climateOf(cut)).toEqual([9000]);
    const recovering = through(cut, first.startDay + 3, first.endsDay);
    const recoveryEnds = first.endsDay + (first.endsDay - first.startDay - 2);
    expect(recovering.downturn).toEqual({
      status: 'recovery',
      answer: 'cut_costs',
      endsDay: recoveryEnds,
    });
    expect(climateOf(recovering)).toEqual([9500]);
    expect(climateOf(through(recovering, first.endsDay + 1, recoveryEnds))).toEqual([10_000]);
  });

  it('takes two days of profit now for a better recovery when the player invests', () => {
    const result = answered(slumping, 'invest');
    const invested = stateAfter(result);
    expect(result).toMatchObject({ ok: true, cashChangeCents: dollars('-200') });
    expect(invested.cashCents).toBe(dollars('9,800'));
    expect(climateOf(invested)).toEqual([7500]);
    const recovering = through(invested, first.startDay + 1, first.endsDay);
    expect(climateOf(recovering)).toEqual([12_000]);
    expect(through(recovering, first.endsDay + 1, first.endsDay + 8).downturn).toEqual({
      status: 'calm',
      endedDay: null,
    });
  });

  it('accepts one answer, only while the downturn runs, and only what cash can pay', () => {
    const settled = { ok: false, error: 'DOWNTURN_SETTLED' };
    expect(answered(start, 'cut_costs')).toEqual(settled);
    expect(answered(stateAfter(answered(slumping, 'ride_out')), 'invest')).toEqual(settled);
    expect(answered({ ...slumping, cashCents: dollars('199') }, 'invest')).toEqual({
      ok: false,
      error: 'INSUFFICIENT_CASH',
    });
  });
});
