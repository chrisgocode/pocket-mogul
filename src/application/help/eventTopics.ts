import { stageName } from '@/application/stageNames';
import { INVESTOR_STAGE } from '@/domain/business/investorRules';
import type { SpecializationPath } from '@/domain/business/specializationRules';
import { FLOAT_PERCENTS, LISTING_STAGE } from '@/domain/business/listingState';

import { daysText, type HelpWriter } from './helpTopic';

const incidents: HelpWriter = (content) => {
  const { risks } = content.economy.businessRules;
  return {
    id: 'incidents',
    title: 'Incidents and insurance',
    summary: 'When something breaks',
    points: [
      `Things go wrong now and then: broken equipment, claims, or supplies that cost more. Never in the first ${daysText(risks.safeDaysAfterPurchase, content)} after you buy.`,
      `One incident takes at most ${risks.treasuryLossCapPercent}% of the treasury.`,
      `From ${stageName(risks.insuranceFromStage)} you can insure against each kind for ${risks.premiumPercent}% of normal sales a day. A policy covers ${risks.coveredLossPercent}% of a loss and halves a slowdown.`,
    ],
  };
};

const dilemmas: HelpWriter = (content) => ({
  id: 'dilemmas',
  title: 'Dilemmas',
  summary: 'Small decisions at your businesses',
  points: [
    `One of your businesses may bring you a question. A new one can come every ${daysText(content.dilemmas.periodDays, content)}.`,
    'Each choice says exactly what it costs and does. A gamble shows its odds and both endings.',
    'Leaving it alone changes nothing.',
  ],
});

const downturns: HelpWriter = (content) => ({
  id: 'downturns',
  title: 'Downturns',
  summary: 'Hard times for every business at once',
  points:
    content.downturns === undefined
      ? []
      : [
          `Once in a while every business earns ${-content.downturns.slumpPercent}% less for ${content.downturns.lengthDays[0]} to ${daysText(content.downturns.lengthDays[1], content)}. Rent, dividends and moguls' companies are not touched.`,
          'Riding it out is free, and things go back to normal.',
          `Cutting costs is free too: only ${-content.downturns.cutCosts.slumpPercent}% less now, but a slower return afterward.`,
          `Investing costs cash and earns ${content.downturns.invest.recoveryPercent}% more for ${daysText(content.downturns.invest.recoveryDays, content)} after it ends.`,
        ],
});

const signed = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

const paths: HelpWriter = ({ specializations }) => {
  if (specializations === undefined)
    return { id: 'paths', title: 'Paths', summary: 'How a business meets hard times', points: [] };
  const { fromStage, changeCostDays, paths: effects } = specializations;
  const effect = (name: string, path: SpecializationPath) =>
    `${name}: ${signed(effects[path].normalPercent)} profit in normal times, ${signed(effects[path].slumpPercent)} in a downturn.`;
  return {
    id: 'paths',
    title: 'Paths',
    summary: 'How a business meets hard times',
    points: [
      `From ${stageName(fromStage)} each business can choose one path. The first choice is free.`,
      effect('Steady', 'steady'),
      effect('Boom and bust', 'boom_and_bust'),
      effect('Recession-proof', 'recession_proof'),
      `Changing path later costs about ${changeCostDays} days of profit from the treasury.`,
    ],
  };
};

const investors: HelpWriter = ({ investors: { buyBackPercent } }) => ({
  id: 'investors',
  title: 'Investors',
  summary: 'Cash now for a share of payouts',
  points: [
    `From ${stageName(INVESTOR_STAGE)} each private business has one investor waiting with an offer. The cash goes to its treasury.`,
    'They then take their share of every payout and withdrawal.',
    `Buy them out whenever you like, for at least ${buyBackPercent}% of what they put in. Each business gets one offer, and must be free of investors to go public.`,
  ],
});

const takeovers: HelpWriter = ({ economy: { businessRules } }) => {
  const { fromStage, acceptFromPercent, acceptAllPercent, lockDays } = businessRules.takeovers;
  return {
    id: 'takeovers',
    title: 'Takeovers',
    summary: 'Buy your rivals',
    points: [
      `From ${stageName(fromStage)} a business can make an offer for a rival, paid from its treasury.`,
      `The rival answers at the next business day. An offer at ${acceptFromPercent}% of their value never works, and ${acceptAllPercent}% always does.`,
      `If they say yes their units join yours, even above the stage's limit. If they say no, wait ${lockDays} business days to try them again.`,
    ],
  };
};

const listing: HelpWriter = () => ({
  id: 'going_public',
  title: 'Going public',
  summary: 'Sell shares in your own business',
  points: [
    `From ${stageName(LISTING_STAGE)} a business can go public. Sell ${FLOAT_PERCENTS.at(0)}% to ${FLOAT_PERCENTS.at(-1)}% of it, and the money goes to its treasury.`,
    'It gets its own page in Markets. Shareholders take their part of every payout.',
    'Buy shares back at the market price. Own them all again and it is private once more.',
  ],
});

export const EVENT_TOPICS: readonly HelpWriter[] = [
  dilemmas,
  incidents,
  downturns,
  paths,
  investors,
  takeovers,
  listing,
];
