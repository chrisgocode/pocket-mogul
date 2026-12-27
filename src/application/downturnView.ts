import type { Content } from '@/content';
import {
  DOWNTURN_ANSWERS,
  type Downturn,
  type DownturnAnswer,
  type DownturnRules,
  type Recovery,
  type Slump,
} from '@/domain/downturnRules';
import { NORMAL_CLIMATE_BPS } from '@/domain/business/owned';
import { downturnPercent } from '@/domain/downturns';
import type { GameState } from '@/domain/gameState';
import { moneyCents, type MoneyCents } from '@/domain/money';

import { affordability, type Affordability } from './affordability';
import { selectCashCents, stateWithUnsavedIncome } from './cashView';
import type { GameSnapshot } from './game';
import type { ReturnStory } from './returnStories';

const BPS_PER_PERCENT = 100;

type DownturnContent = NonNullable<Content['downturns']>;

export type DownturnOption = Affordability & {
  readonly answer: DownturnAnswer;
  readonly costCents: MoneyCents;
  readonly profitPercent: number;
  readonly recoveryPercent: number;
  readonly recoveryDays: number;
};

export type SlumpView = {
  readonly status: 'slump';
  readonly title: string;
  readonly story: string;
  readonly profitPercent: number;
  readonly endsInMs: number;
  readonly answer: Slump['answer'];
  readonly options: readonly DownturnOption[];
};

export type RecoveryView = {
  readonly status: 'recovery';
  readonly profitPercent: number;
  readonly endsInMs: number;
  readonly answer: Recovery['answer'];
};

export type DownturnView = { readonly status: 'calm' } | SlumpView | RecoveryView;

type Running = {
  readonly rules: DownturnContent;
  readonly day: number;
  readonly cashCents: MoneyCents;
};

function recoveryOf(answer: DownturnAnswer, { slump, rules, day }: Running & { slump: Slump }) {
  if (answer === 'ride_out') return { recoveryPercent: 0, recoveryDays: 0 };
  if (answer === 'invest') {
    const { recoveryPercent, recoveryDays } = rules.invest;
    return { recoveryPercent, recoveryDays };
  }
  return {
    recoveryPercent: rules.cutCosts.recoveryPercent,
    recoveryDays: Math.max(1, slump.endsDay - day),
  };
}

function optionsFor(slump: Slump, running: Running): DownturnOption[] {
  if (slump.answer !== 'none') return [];
  return DOWNTURN_ANSWERS.map((answer) => {
    const costCents = answer === 'invest' ? slump.investCents : moneyCents(0);
    const cost = affordability(costCents, running.cashCents);
    return Object.assign(
      {
        answer,
        costCents,
        profitPercent: downturnPercent({ ...slump, answer }, running.rules),
        ...recoveryOf(answer, { ...running, slump }),
      },
      cost,
    );
  });
}

const headlineOf = (slump: Slump, { headlines }: DownturnContent) =>
  headlines[slump.startDay % headlines.length] ?? { title: 'A downturn', story: '' };

export function selectDownturn(snapshot: GameSnapshot, content: Content): DownturnView {
  const rules = content.downturns;
  const state = stateWithUnsavedIncome(snapshot, content);
  const { downturn, clock } = state;
  if (rules === undefined || downturn.status === 'calm') return { status: 'calm' };
  const { dayMs } = content.economy.businessRules;
  const profitPercent = downturnPercent(downturn, rules);
  const endsInMs = Math.max(0, downturn.endsDay * dayMs - clock.simulationMs);
  if (downturn.status === 'recovery')
    return { status: 'recovery', profitPercent, endsInMs, answer: downturn.answer };
  const running = {
    rules,
    day: Math.floor(clock.simulationMs / dayMs),
    cashCents: selectCashCents(snapshot, content),
  };
  return {
    status: 'slump',
    ...headlineOf(downturn, rules),
    profitPercent,
    endsInMs,
    answer: downturn.answer,
    options: optionsFor(downturn, running),
  };
}

export function climatePercentAt(
  { state }: GameSnapshot,
  businessId: string | undefined,
): number | undefined {
  const owned = state.businesses.find(({ definitionId }) => definitionId === businessId);
  return owned && (owned.climateBps - NORMAL_CLIMATE_BPS) / BPS_PER_PERCENT;
}

export function hasChosenPaths({ state }: GameSnapshot): boolean {
  return state.businesses.some(({ specialization }) => specialization !== 'none');
}

function storyOf(downturn: Downturn, rules: DownturnRules): ReturnStory {
  if (downturn.status === 'slump')
    return {
      key: 'downturn:begun',
      title: 'A downturn has begun',
      detail: `Business profit is ${downturnPercent(downturn, rules)}% until it passes`,
    };
  return {
    key: 'downturn:over',
    title: 'A downturn came and went',
    detail: `Business profit was ${rules.slumpPercent}% while it lasted`,
  };
}

export function downturnStory(
  { downturn, clock }: GameState,
  absence: { readonly content: Content; readonly creditedMs: number },
): ReturnStory[] {
  const { content, creditedMs } = absence;
  if (content.downturns === undefined || downturn.status === 'recovery') return [];
  const day = downturn.status === 'slump' ? downturn.startDay : downturn.endedDay;
  const leftDay = (clock.simulationMs - creditedMs) / content.economy.businessRules.dayMs;
  return day === null || day <= leftDay ? [] : [storyOf(downturn, content.downturns)];
}
