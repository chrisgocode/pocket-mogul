import { durationText } from '@/application/clockText';

import { bpsPercent, daysText, dollarText, type HelpWriter } from './helpTopic';

const trading: HelpWriter = ({ economy: { market }, stocks, coins }) => ({
  id: 'trading',
  title: 'Stocks and coins',
  summary: 'Buy low, sell high, pay the fee',
  points: [
    `${stocks.length} stocks and ${coins.length} coins trade on the game's own market. Prices move once a minute and have nothing to do with real ones.`,
    `A trade costs ${bpsPercent(market.stocks.feeBps)} for stocks and ${bpsPercent(market.crypto.feeBps)} for coins. The smallest buy is ${dollarText(market.minBuyNotional)}.`,
    'Blue chips are large and pay dividends. Penny stocks and coins swing much harder.',
    `The market's mood and the news change every ${durationText(market.regimeEveryTicks * market.tickMs)}. News nudges a price for a while. It never promises one.`,
  ],
});

const dividends: HelpWriter = ({ stocks }) => ({
  id: 'dividends',
  title: 'Dividends',
  summary: 'Stocks that pay you to hold them',
  points: [
    `${stocks.filter(({ dividendCentsPerSharePerHour }) => dividendCentsPerSharePerHour > 0n).length} stocks pay a fixed amount per share every market hour.`,
    'You earn for the time you hold a share, so buying just before a payout gains nothing extra.',
    'The Dividends page in Markets ranks what pays you and what else could.',
  ],
});

const boards: HelpWriter = ({ boardSeats: { seats } }) => ({
  id: 'board_seats',
  title: 'Board seats',
  summary: 'Own enough of a company and it pays you',
  points:
    seats.length === 0
      ? []
      : [
          'Every stock has a fixed number of shares, and you can never buy more than there are.',
          `Own a big enough part and you get a title: ${seats.map(({ percent, title }) => `${title} at ${percent}%`).join(', ')}.`,
          'Each title pays a fixed salary for as long as you keep the shares. A bigger one pays more.',
          'The Board seats page in Markets lists yours and the closest ones.',
        ],
});

const alerts: HelpWriter = () => ({
  id: 'price_alerts',
  title: 'Price alerts',
  summary: 'Be told when a price gets there',
  points: [
    'Set one price above and one below on any stock or coin. Each tells you once.',
    'Turn on notifications in Price alerts to hear about it while the app is closed.',
    'An alert only tells you. It never trades.',
  ],
});

const property: HelpWriter = ({ properties, economy: { propertyRules: rules } }) => ({
  id: 'property',
  title: 'Property',
  summary: 'Rent, and what raises it',
  points: [
    `There are ${properties.length} properties, one of each. Buy one, then press Rent out to start the income.`,
    `Renovation adds ${rules.levelEffectPercent.renovationRent}% rent a level and Furnishings ${rules.levelEffectPercent.furnishingsRent}%. Building Systems cuts upkeep ${rules.levelEffectPercent.systemsSaving}% a level.`,
    `Bigger buildings can expand up to ${rules.maxExpansionLevel} times.`,
    `A sale pays ${rules.saleValuePercent}% of its value, which counts ${rules.valueUpgradePercent}% of what you spent on upgrades.`,
  ],
});

const collection: HelpWriter = (content) => {
  const { lotCount, lotDays, saleReturnPercent, sets, perkCaps } = content.collection;
  return {
    id: 'collection',
    title: 'The Collection',
    summary: 'Art, cars, watches and other treasures',
    points: [
      `${lotCount} pieces are up for auction at a time, and change every ${daysText(lotDays, content)}.`,
      `A piece's value rises and falls. Selling pays ${saleReturnPercent}% of it.`,
      `Finish any of the ${sets.filter(({ access }) => access === 'open').length} sets for a lasting perk. Together they add up to ${perkCaps.tap}% to taps and ${perkCaps.resale}% to sales.`,
      'Put your favorite on show and it appears on Earn.',
    ],
  };
};

export const ASSET_TOPICS: readonly HelpWriter[] = [
  trading,
  dividends,
  boards,
  alerts,
  property,
  collection,
];
