import type { Business, Content } from '@/content';
import { businessDayOf, findBusiness } from '@/domain/business/definition';
import type {
  Dilemma,
  DilemmaChoice,
  DilemmaEffect,
  DilemmaEnding,
  DilemmaOutcome,
} from '@/domain/business/dilemmaRules';
import {
  choiceCostCents,
  dayWorthCents,
  dilemmaAt,
  treasuryChangeCents,
} from '@/domain/business/dilemmas';
import type { GameState } from '@/domain/gameState';
import type { MoneyCents } from '@/domain/money';

import { stateWithUnsavedIncome } from './cashView';
import { businessEconomy } from './economy';
import type { GameSnapshot } from './game';

export type EffectView = {
  readonly treasuryCents: MoneyCents;
  readonly profitPercent: number;
  readonly days: number;
};

export type ChoiceView = {
  readonly id: string;
  readonly label: string;
  readonly costCents: MoneyCents;
  readonly standing: 'open' | 'short';
} & (
  | { readonly kind: 'sure'; readonly effect: EffectView }
  | {
      readonly kind: 'gamble';
      readonly chancePercent: number;
      readonly won: EffectView;
      readonly lost: EffectView;
    }
);

export type DilemmaView =
  | { readonly status: 'none' }
  | {
      readonly status: 'open';
      readonly business: Business;
      readonly dilemma: Dilemma;
      readonly endsInMs: number;
      readonly choices: readonly ChoiceView[];
    }
  | {
      readonly status: 'answered';
      readonly business: Business;
      readonly dilemma: Dilemma;
      readonly outcome: Exclude<DilemmaOutcome, 'passed'>;
      readonly story: string;
      readonly effect: Omit<EffectView, 'treasuryCents'>;
      readonly treasuryChangeCents: MoneyCents;
    };

export type AftermathView = {
  readonly title: string;
  readonly profitPercent: number;
  readonly daysLeft: number;
};

const NO_CHANGE_BPS = 10_000;
const BPS_PER_PERCENT = 100;
const NONE: DilemmaView = { status: 'none' };

function effectView(effect: DilemmaEffect, dayWorth: bigint): EffectView {
  return {
    treasuryCents: treasuryChangeCents(effect, dayWorth),
    profitPercent: effect.profitPercent,
    days: effect.days,
  };
}

function choiceView(
  choice: DilemmaChoice,
  { dayWorth, treasuryCents }: { dayWorth: bigint; treasuryCents: MoneyCents },
): ChoiceView {
  const costCents = choiceCostCents(choice, dayWorth);
  const { id, label } = choice;
  const standing = treasuryCents < costCents ? 'short' : 'open';
  const shared = { id, label, costCents, standing } as const;
  if (choice.kind === 'sure')
    return { ...shared, kind: 'sure', effect: effectView(choice.ending.effect, dayWorth) };
  return {
    ...shared,
    kind: 'gamble',
    chancePercent: choice.chancePercent,
    won: effectView(choice.won.effect, dayWorth),
    lost: effectView(choice.lost.effect, dayWorth),
  };
}

function endingFor(
  choice: DilemmaChoice,
  outcome: DilemmaOutcome,
): { ending: DilemmaEnding; outcome: Exclude<DilemmaOutcome, 'passed'> } {
  if (choice.kind === 'sure') return { ending: choice.ending, outcome: 'sure' };
  return outcome === 'won'
    ? { ending: choice.won, outcome: 'won' }
    : { ending: choice.lost, outcome: 'lost' };
}

function answeredView(
  answer: Extract<GameState['dilemmaAnswer'], { status: 'answered' }>,
  content: Content,
): DilemmaView {
  const dilemma = content.dilemmas.list.find((each) => each.id === answer.dilemmaId);
  const business = content.businesses.find((each) => each.id === dilemma?.businessId);
  const choice = dilemma?.choices.find((each) => each.id === answer.choiceId);
  if (dilemma === undefined || business === undefined || choice === undefined) return NONE;
  const { ending, outcome } = endingFor(choice, answer.outcome);
  const { profitPercent, days } = ending.effect;
  return {
    status: 'answered',
    business,
    dilemma,
    outcome,
    story: ending.story,
    effect: { profitPercent, days },
    treasuryChangeCents: answer.treasuryChangeCents,
  };
}

export function selectDilemma(snapshot: GameSnapshot, content: Content): DilemmaView {
  const state = stateWithUnsavedIncome(snapshot, content);
  const { catalog, rules } = businessEconomy(content);
  const open = dilemmaAt(state, { rules: content.dilemmas, dayMs: rules.dayMs });
  if (open === undefined) return NONE;
  const { dilemmaAnswer } = state;
  if (dilemmaAnswer.status === 'answered' && dilemmaAnswer.period === open.period)
    return answeredView(dilemmaAnswer, content);
  const { businessId } = open.dilemma;
  const business = content.businesses.find((each) => each.id === businessId);
  const owned = state.businesses.find((each) => each.definitionId === businessId);
  const definition = findBusiness(catalog, businessId);
  if (business === undefined || owned === undefined || definition === undefined) return NONE;
  const purse = {
    dayWorth: dayWorthCents(owned, { definition, rules }),
    treasuryCents: owned.treasuryCents,
  };
  return {
    status: 'open',
    business,
    dilemma: open.dilemma,
    endsInMs: open.endsAtMs - state.clock.simulationMs,
    choices: open.dilemma.choices.map((choice) => choiceView(choice, purse)),
  };
}

export function selectAftermath(
  snapshot: GameSnapshot,
  request: { readonly businessId: string; readonly content: Content },
): AftermathView | undefined {
  const { content, businessId } = request;
  const { state } = snapshot;
  const aftermath = state.businesses.find((each) => each.definitionId === businessId)?.aftermath;
  if (aftermath === undefined || aftermath.status === 'none') return undefined;
  const today = businessDayOf(state.clock.simulationMs, content.economy.businessRules);
  return {
    title:
      content.dilemmas.list.find((each) => each.id === aftermath.dilemmaId)?.title ??
      'An earlier decision',
    profitPercent: (aftermath.profitBps - NO_CHANGE_BPS) / BPS_PER_PERCENT,
    daysLeft: Math.max(1, aftermath.endsDay - today),
  };
}
