import type { MoneyCents } from '@/domain/money';

export const PASS_CHOICE = 'pass';

export type DilemmaEffect = {
  readonly treasuryDayPercent: number;
  readonly profitPercent: number;
  readonly days: number;
};

export type DilemmaEnding = { readonly story: string; readonly effect: DilemmaEffect };

export type DilemmaChoice = { readonly id: string; readonly label: string } & (
  | { readonly kind: 'sure'; readonly ending: DilemmaEnding }
  | {
      readonly kind: 'gamble';
      readonly chancePercent: number;
      readonly won: DilemmaEnding;
      readonly lost: DilemmaEnding;
    }
);

export type Dilemma = {
  readonly id: string;
  readonly businessId: string;
  readonly title: string;
  readonly story: string;
  readonly choices: readonly DilemmaChoice[];
};

export type DilemmaRules = {
  readonly periodDays: number;
  readonly list: readonly Dilemma[];
};

export type DilemmaOutcome = 'passed' | 'sure' | 'won' | 'lost';

export type DilemmaAnswer =
  | { readonly status: 'none' }
  | {
      readonly status: 'answered';
      readonly period: number;
      readonly dilemmaId: string;
      readonly choiceId: string;
      readonly outcome: DilemmaOutcome;
      readonly treasuryChangeCents: MoneyCents;
    };

export const NO_DILEMMA_ANSWER: DilemmaAnswer = { status: 'none' };

export type Aftermath =
  | { readonly status: 'none' }
  | {
      readonly status: 'active';
      readonly dilemmaId: string;
      readonly endsDay: number;
      readonly profitBps: number;
    };

export const NO_AFTERMATH: Aftermath = { status: 'none' };
