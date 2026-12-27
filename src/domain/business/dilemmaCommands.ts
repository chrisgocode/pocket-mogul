import type { CommandResult } from '@/domain/commands';
import type { GameState } from '@/domain/gameState';
import { drawInt } from '@/domain/marketRandom';
import { moneyCents } from '@/domain/money';

import { changed, lookUpOwned, type BusinessOrder } from './commands';
import { businessDayOf } from './definition';
import {
  PASS_CHOICE,
  type Aftermath,
  type DilemmaChoice,
  type DilemmaEnding,
  type DilemmaOutcome,
  type DilemmaRules,
} from './dilemmaRules';
import {
  choiceCostCents,
  dayWorthCents,
  dilemmaAt,
  treasuryChangeCents,
  type OpenDilemma,
} from './dilemmas';

export type AnswerDilemma = {
  readonly type: 'AnswerDilemma';
  readonly businessId: string;
  readonly dilemmaId: string;
  readonly choiceId: string;
};

type DilemmaOrder = BusinessOrder & Omit<AnswerDilemma, 'type'> & { readonly rules: DilemmaRules };

const NO_CHANGE = 10_000;
const BPS_PER_PERCENT = 100;
const SURE_THING = 100;

function endingOf(
  choice: DilemmaChoice,
  asked: { seed: string; open: OpenDilemma },
): { outcome: DilemmaOutcome; ending: DilemmaEnding } {
  if (choice.kind === 'sure') return { outcome: 'sure', ending: choice.ending };
  const { dilemma, period } = asked.open;
  const roll = drawInt(
    { seed: asked.seed, tick: period, scope: `dilemma:${dilemma.id}`, stream: choice.id },
    [1, SURE_THING],
  );
  return roll <= choice.chancePercent
    ? { outcome: 'won', ending: choice.won }
    : { outcome: 'lost', ending: choice.lost };
}

function aftermathOf(
  { effect }: DilemmaEnding,
  running: { dilemmaId: string; day: number; current: Aftermath },
): Aftermath {
  if (effect.profitPercent === 0 || effect.days === 0) return running.current;
  return {
    status: 'active',
    dilemmaId: running.dilemmaId,
    endsDay: running.day + effect.days + 1,
    profitBps: NO_CHANGE + effect.profitPercent * BPS_PER_PERCENT,
  };
}

function openDilemma(state: GameState, order: DilemmaOrder): OpenDilemma | undefined {
  const open = dilemmaAt(state, { rules: order.rules, dayMs: order.economy.rules.dayMs });
  const asked =
    open?.dilemma.id === order.dilemmaId && open.dilemma.businessId === order.businessId;
  const { dilemmaAnswer } = state;
  const answered = dilemmaAnswer.status === 'answered' && dilemmaAnswer.period === open?.period;
  return asked && !answered ? open : undefined;
}

type Asked = {
  readonly open: OpenDilemma;
  readonly found: Extract<ReturnType<typeof lookUpOwned>, { ok: true }>;
};

function passed(state: GameState, open: OpenDilemma): CommandResult {
  const dilemmaAnswer = {
    status: 'answered',
    period: open.period,
    dilemmaId: open.dilemma.id,
    choiceId: PASS_CHOICE,
    outcome: 'passed',
    treasuryChangeCents: moneyCents(0),
  } as const;
  return { ok: true, state: { ...state, dilemmaAnswer }, cashChangeCents: moneyCents(0) };
}

function chosen(state: GameState, choice: DilemmaChoice, { open, found }: Asked): CommandResult {
  const { owned, pricing } = found;
  const dayWorth = dayWorthCents(owned, pricing);
  if (owned.treasuryCents < choiceCostCents(choice, dayWorth))
    return { ok: false, error: 'INSUFFICIENT_TREASURY' };
  const { outcome, ending } = endingOf(choice, { seed: state.market.seed, open });
  const change = treasuryChangeCents(ending.effect, dayWorth);
  const { period, dilemma } = open;
  const dilemmaAnswer = {
    status: 'answered',
    period,
    dilemmaId: dilemma.id,
    choiceId: choice.id,
    outcome,
    treasuryChangeCents: change,
  } as const;
  const day = businessDayOf(state.clock.simulationMs, pricing.rules);
  return changed(
    { ...state, dilemmaAnswer },
    {
      ...owned,
      treasuryCents: moneyCents(owned.treasuryCents + change),
      aftermath: aftermathOf(ending, { dilemmaId: dilemma.id, day, current: owned.aftermath }),
    },
  );
}

export function applyAnswerDilemma(state: GameState, order: DilemmaOrder): CommandResult {
  const found = lookUpOwned(state, order);
  if (!found.ok) return found;
  const open = openDilemma(state, order);
  if (open === undefined) return { ok: false, error: 'DILEMMA_CLOSED' };
  if (order.choiceId === PASS_CHOICE) return passed(state, open);
  const choice = open.dilemma.choices.find((each) => each.id === order.choiceId);
  return choice === undefined
    ? { ok: false, error: 'DILEMMA_CLOSED' }
    : chosen(state, choice, { open, found });
}
