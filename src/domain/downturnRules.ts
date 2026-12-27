import type { MoneyCents } from './money';

export const DOWNTURN_ANSWERS = ['ride_out', 'cut_costs', 'invest'] as const;

export type DownturnAnswer = (typeof DOWNTURN_ANSWERS)[number];

export type AnswerDownturn = {
  readonly type: 'AnswerDownturn';
  readonly answer: DownturnAnswer;
};

type DayRange = readonly [min: number, max: number];

export type DownturnRules = {
  readonly cycleDays: number;
  readonly startDays: DayRange;
  readonly lengthDays: DayRange;
  readonly slumpPercent: number;
  readonly cutCosts: { readonly slumpPercent: number; readonly recoveryPercent: number };
  readonly invest: {
    readonly costDays: number;
    readonly recoveryPercent: number;
    readonly recoveryDays: number;
  };
};

export type Slump = {
  readonly status: 'slump';
  readonly startDay: number;
  readonly endsDay: number;
  readonly investCents: MoneyCents;
  readonly answer: DownturnAnswer | 'none';
  readonly recoveryDays: number;
};

export type Recovery = {
  readonly status: 'recovery';
  readonly answer: Exclude<DownturnAnswer, 'ride_out'>;
  readonly endsDay: number;
};

export type Downturn =
  | { readonly status: 'calm'; readonly endedDay: number | null }
  | Slump
  | Recovery;

export const NO_DOWNTURN: Downturn = { status: 'calm', endedDay: null };
