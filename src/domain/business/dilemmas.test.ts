import type { CommandResult } from '@/domain/commands';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { businessRules, ownedBusiness, vendingDefinition } from '@/domain/testRules';

import { withAftermathProfit, withoutEndedAftermath } from './aftermath';
import { applyAnswerDilemma } from './dilemmaCommands';
import type { DilemmaChoice, DilemmaRules } from './dilemmaRules';
import { dilemmaAt } from './dilemmas';
import type { OwnedBusiness } from './owned';

const DAY_MS = 600_000;
const DAY_PROFIT = dollars('100');

const spend: DilemmaChoice = {
  kind: 'sure',
  id: 'spend',
  label: 'Pay for posters',
  ending: {
    story: 'Seen all over town.',
    effect: { treasuryDayPercent: -50, profitPercent: 25, days: 3 },
  },
};
const bet: DilemmaChoice = {
  kind: 'gamble',
  id: 'bet',
  label: 'Flip for it',
  chancePercent: 50,
  won: { story: 'Heads.', effect: { treasuryDayPercent: 200, profitPercent: 0, days: 0 } },
  lost: { story: 'Tails.', effect: { treasuryDayPercent: -100, profitPercent: 0, days: 0 } },
};

const rules: DilemmaRules = {
  periodDays: 6,
  list: ['first', 'second'].map((id) => ({
    id,
    businessId: 'vending',
    title: id,
    story: id,
    choices: [spend, bet],
  })),
};

const economy = {
  catalog: [{ ...vendingDefinition, incidents: [] }],
  rules: businessRules,
};

const vending = (change: Partial<OwnedBusiness> = {}) =>
  ownedBusiness('vending', { treasuryCents: dollars('1,000'), ...change });

function onDay(day: number, change: Partial<GameState> = {}): GameState {
  return {
    ...freshGameState({ saveId: 'asker', economyVersion: 2, wallMs: 0 }),
    clock: { simulationMs: day * DAY_MS, lastWallCheckpointMs: 0 },
    businesses: [vending()],
    ...change,
  };
}

const asked = (state: GameState) => dilemmaAt(state, { rules, dayMs: DAY_MS });

const answer = (state: GameState, choiceId: string, dilemmaId = asked(state)?.dilemma.id ?? '') =>
  applyAnswerDilemma(state, { businessId: 'vending', dilemmaId, choiceId, economy, rules });

const stateAfter = (result: CommandResult) => (result.ok ? result.state : onDay(0));

describe('when a dilemma is asked (BUS23)', () => {
  it('asks once every six business days about an open business owned before it began', () => {
    expect(asked(onDay(5))).toBeUndefined();
    expect(asked(onDay(6))).toMatchObject({ period: 1, endsAtMs: 12 * DAY_MS });
    expect(asked(onDay(11))).toEqual(asked(onDay(6)));
    expect(asked(onDay(12))?.dilemma.id).not.toBe(asked(onDay(6))?.dilemma.id);
    expect(asked(onDay(8, { businesses: [vending({ purchasedDay: 7 })] }))).toBeUndefined();
    expect(asked(onDay(8, { businesses: [vending({ status: 'closed' })] }))).toBeUndefined();
  });
});

describe('answering a dilemma (BUS23)', () => {
  it('pays the stated cost from the treasury and changes profit for the stated days', () => {
    const result = answer(onDay(6), 'spend');
    expect(result).toMatchObject({ ok: true, cashChangeCents: 0n });
    expect(stateAfter(result)).toMatchObject({
      dilemmaAnswer: { status: 'answered', period: 1, outcome: 'sure' },
      businesses: [{ aftermath: { status: 'active', endsDay: 10, profitBps: 12_500 } }],
    });
    const spent = dollars('1,000') - stateAfter(result).businesses[0]!.treasuryCents;
    expect(spent).toBe(DAY_PROFIT / 2n);
  });

  it('draws a gamble from the save, so a retry cannot change it', () => {
    const first = stateAfter(answer(onDay(6), 'bet'));
    const again = stateAfter(answer(onDay(9), 'bet'));
    expect(again.dilemmaAnswer).toEqual(first.dilemmaAnswer);
    expect([dollars('1,200'), dollars('900')]).toContain(first.businesses[0]!.treasuryCents);
  });

  it('needs the worst case of a gamble in the treasury', () => {
    const poor = onDay(6, { businesses: [vending({ treasuryCents: dollars('99') })] });
    expect(answer(poor, 'bet')).toEqual({ ok: false, error: 'INSUFFICIENT_TREASURY' });
  });

  it('takes one answer per dilemma and refuses one that has passed', () => {
    const answered = stateAfter(answer(onDay(6), 'pass'));
    expect(answered.businesses).toEqual(onDay(6).businesses);
    expect(answer(answered, 'spend')).toEqual({ ok: false, error: 'DILEMMA_CLOSED' });
    const stale = asked(onDay(6))!.dilemma.id;
    expect(answer(onDay(12), 'spend', stale)).toEqual({ ok: false, error: 'DILEMMA_CLOSED' });
  });
});

describe('the aftermath of a choice (BUS23)', () => {
  const lasting = vending({
    aftermath: { status: 'active', dilemmaId: 'first', endsDay: 10, profitBps: 8000 },
  });

  it('scales a profit, never a loss, and ends on its day', () => {
    expect(withAftermathProfit(lasting, 1000n)).toBe(800n);
    expect(withAftermathProfit(lasting, -1000n)).toBe(-1000n);
    expect(withoutEndedAftermath(lasting, 9)).toBe(lasting);
    expect(withoutEndedAftermath(lasting, 10).aftermath).toEqual({ status: 'none' });
  });
});
