import type { Content } from '@/content';
import { formatMoneyExact, type MoneyCents } from '@/domain/money';
import { durationText } from '@/application/clockText';

const BPS_PER_PERCENT = 100;

export type HelpTopic = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly points: readonly string[];
};

export type HelpWriter = (content: Content) => HelpTopic;

export const dollarText = (cents: MoneyCents) => formatMoneyExact(cents).replace(/\.00$/, '');

export const bpsPercent = (bps: number) => `${bps / BPS_PER_PERCENT}%`;

export const daysText = (days: number, { economy }: Content) =>
  `${days} business days (${durationText(days * economy.businessRules.dayMs)})`;
