import { startTestGameFrom, withoutIncidents } from '@/application/testGame';
import { selectDownturn } from '@/application/downturnView';
import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshAdSchedule } from '@/domain/adSchedule';
import { dilemmaAt } from '@/domain/business/dilemmas';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

import { applySaveEdit, editSave, type SaveEdit } from './saveEdits';

const content = withoutIncidents(getContent());
const DAY_MS = content.economy.businessRules.dayMs;
const HOUR_MS = 3_600_000;
const LEFT_AT_MS = 1_800_000_000_000;

const fresh = freshGameState({
  saveId: 'dev-menu',
  economyVersion: CURRENT_ECONOMY_VERSION,
  wallMs: LEFT_AT_MS,
});

const owner: GameState = {
  ...fresh,
  cashCents: dollars('10'),
  businesses: [ownedBusiness('vending')],
  clock: { simulationMs: 7.5 * DAY_MS, lastWallCheckpointMs: LEFT_AT_MS },
};

function edited(state: GameState, edit: SaveEdit): GameState {
  const result = applySaveEdit(state, edit, content);
  if (result.status === 'refused') throw new Error(result.reason);
  return result.state;
}

describe('dev menu save edits', () => {
  it('adds cash, which unlocks tiers once the game reopens', async () => {
    const rich = edited(fresh, { type: 'addCash', cents: dollars('10,000,000') });
    const session = await startTestGameFrom(rich, { content });
    await session.game.checkpoint();
    const { state } = session.game.getSnapshot();
    expect(state.cashCents).toBe(dollars('10,000,000'));
    expect(state.unlockedTiers).toEqual([1, 2, 3, 4]);
  });

  it('starts a downturn today that the game then runs as usual', async () => {
    const slump = edited(owner, { type: 'startDownturn' });
    expect(slump.clock).toEqual(owner.clock);
    const session = await startTestGameFrom(slump, { content });
    session.clock.advance(DAY_MS);
    await session.game.checkpoint();
    expect(selectDownturn(session.game.getSnapshot(), content)).toMatchObject({
      status: 'slump',
      profitPercent: -25,
    });
  });

  it('refuses a downturn without a profitable business or while one runs', () => {
    const start = { type: 'startDownturn' } as const;
    expect(applySaveEdit(fresh, start, content).status).toBe('refused');
    expect(applySaveEdit(edited(owner, start), start, content).status).toBe('refused');
  });

  it('asks the current business question again after an answer', () => {
    const open = dilemmaAt(owner, { rules: content.dilemmas, dayMs: DAY_MS })!;
    const answered: GameState = {
      ...owner,
      dilemmaAnswer: {
        status: 'answered',
        period: open.period,
        dilemmaId: open.dilemma.id,
        choiceId: 'pass',
        outcome: 'passed',
        treasuryChangeCents: dollars('0'),
      },
    };
    expect(edited(answered, { type: 'askDilemmaAgain' }).dilemmaAnswer).toEqual({ status: 'none' });
    expect(applySaveEdit(fresh, { type: 'askDilemmaAgain' }, content).status).toBe('refused');
  });

  it('clears ad limits and seen tips', () => {
    const played: GameState = {
      ...owner,
      seenCoachMarks: ['markets'],
      adSchedule: { ...freshAdSchedule(), sessions: 9 },
      adRewards: { ...owner.adRewards, used: { briefcase: 3 } },
    };
    const cleared = edited(played, { type: 'resetAdLimits' });
    expect(cleared.adRewards.used).toEqual({});
    expect(cleared.adSchedule).toEqual(freshAdSchedule());
    expect(edited(played, { type: 'showTipsAgain' }).seenCoachMarks).toEqual([]);
  });
});

describe('editing the stored save', () => {
  const skipHour = { edit: { type: 'skipTime', ms: HOUR_MS }, content } as const;

  it('pays an hour away when the edited save reopens', async () => {
    const session = await startTestGameFrom(owner, { content });
    await session.game.pause();
    const before = session.game.getSnapshot().state;
    await expect(editSave(session.store, skipHour)).resolves.toEqual({ status: 'edited' });

    const reopened = await session.restart();
    const { state } = reopened.game.getSnapshot();
    expect(state.clock.simulationMs - before.clock.simulationMs).toBe(HOUR_MS);
    expect(state.returnSummary).toMatchObject({ summary: { awayMs: HOUR_MS } });
    expect(state.cashCents).toBeGreaterThan(before.cashCents);
  });

  it('leaves a save it cannot read alone', async () => {
    const session = await startTestGameFrom(owner, { content });
    session.replaceSaveDocument('damaged');
    await expect(editSave(session.store, skipHour)).resolves.toMatchObject({ status: 'refused' });
    expect(session.saveDocument()).toBe('damaged');
  });
});
