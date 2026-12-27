import { durationText } from '@/application/clockText';
import { SPECIALTY_STAGE, stageName } from '@/application/stageNames';

import { daysText, type HelpWriter } from './helpTopic';

const earning: HelpWriter = ({ economy: { businessRules: rules } }) => ({
  id: 'business_profit',
  title: 'How a business earns',
  summary: 'Customers, capacity and costs',
  points: [
    `Everything is counted by the business day, which lasts ${durationText(rules.dayMs)}.`,
    'Customers want to buy (demand) and your units can serve so many (capacity). You sell the smaller of the two.',
    'Profit is sales minus upkeep, the cost of each customer, and wages.',
    'A higher price earns more per customer but brings fewer of them.',
    'Fix whichever is short: add units when customers wait, add sales staff or Quality when units stand idle.',
  ],
});

const treasury: HelpWriter = ({ economy: { businessRules: rules } }) => ({
  id: 'treasury',
  title: 'Treasury and payout',
  summary: 'Where profit goes',
  points: [
    `Payout is the share of profit that goes straight to your cash. A new business pays out ${rules.defaultPayoutPercent}%. The rest stays in its treasury.`,
    'The treasury pays for units, upgrades, staff, stages, insurance and takeovers.',
    'Deposit or withdraw at any time.',
    'If losses empty the treasury the business closes and stops earning. It keeps its units, staff and upgrades, and a deposit opens it again. Your own cash is never taken.',
  ],
});

const upgrades: HelpWriter = ({ economy: { businessRules: rules } }) => ({
  id: 'units_and_upgrades',
  title: 'Units, Quality and Efficiency',
  summary: 'Ways to grow a business',
  points: [
    `Each extra unit serves as many customers as the first, and brings ${rules.extraUnitDemandPercent}% as many.`,
    `Each Quality level brings ${rules.qualityDemandPercent}% more customers.`,
    `Each Efficiency level makes a customer ${rules.efficiencySavingPercent}% cheaper to serve.`,
    `Both upgrades go to level ${rules.maxTrackLevel}. Every step costs more than the last.`,
  ],
});

const staff: HelpWriter = ({ economy: { businessRules: rules } }) => ({
  id: 'staff',
  title: 'Staff and managers',
  summary: 'Who does what, and what they cost',
  points: [
    `Operations staff add ${rules.staff.operationsCapacityPercent}% capacity each. Sales staff add ${rules.staff.salesDemandPercent}% customers each.`,
    `A manager adds ${rules.staff.managerProfitPercent}% to profit, picks the best price each day and handles the routine.`,
    `Wages are paid every business day. Hiring also costs ${rules.staff.signingFeeDays} days of wages. Letting someone go is free.`,
    'A manager never moves money, accepts a contract, answers a decision or sells anything.',
  ],
});

const stages: HelpWriter = ({ economy: { businessRules: rules } }) => ({
  id: 'stages',
  title: 'Stages',
  summary: `From ${stageName(1)} to ${stageName(rules.stages.length)}`,
  points: [
    `A business grows through ${rules.stages.map((_stage, index) => stageName(index + 1)).join(', ')}.`,
    'To move up, fill every unit the stage allows, own the business long enough, and pay from its treasury.',
    `Unit limits are ${rules.stages.map(({ unitCap }) => unitCap).join(', ')}.`,
    `${stageName(SPECIALTY_STAGE)} opens the business's own specialty and insurance, ${stageName(rules.takeovers.fromStage)} opens takeovers, and the last stage offers a signature upgrade.`,
  ],
});

const synergies: HelpWriter = ({ synergies: { capPercent } }) => ({
  id: 'synergies',
  title: 'Synergies',
  summary: 'Businesses that help each other',
  points: [
    'Owning two related businesses gives each a small bonus: more customers, more capacity or lower costs.',
    `One business's bonuses add up to ${capPercent}% at most.`,
    'The Empire page, opened from Businesses, shows every pair and which purchase would complete one.',
  ],
});

const selling: HelpWriter = (content) => {
  const { saleReturnPercent, sectorMultipleDays } = content.economy.businessRules;
  return {
    id: 'selling_a_business',
    title: 'What a business is worth',
    summary: 'Selling, and valuation',
    points: [
      `Selling a private business pays back ${saleReturnPercent}% of what you spent on it, plus its whole treasury.`,
      `Its valuation is different: about ${daysText(sectorMultipleDays, content)} of normal profit. Investors, takeovers and share prices use that.`,
      'Buying it again later starts from the beginning.',
    ],
  };
};

export const BUSINESS_TOPICS: readonly HelpWriter[] = [
  earning,
  treasury,
  upgrades,
  staff,
  stages,
  synergies,
  selling,
];
