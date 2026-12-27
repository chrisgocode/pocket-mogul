import { durationText } from '@/application/clockText';

import { bpsPercent, dollarText, type HelpWriter } from './helpTopic';

const taxes: HelpWriter = ({ economy }) => ({
  id: 'taxes',
  title: 'Taxes',
  summary: 'Returns, audits and debt',
  points:
    economy.taxes === undefined
      ? []
      : [
          `Profit, rent, dividends and gains are taxed. Taps are not. The rate rises with your net worth, to ${bpsPercent(economy.taxes.topRateBps)} on the largest fortunes, and the first ${dollarText(economy.taxes.bands[0]!.upToCents)} counts at ${bpsPercent(economy.taxes.bands[0]!.rateBps)}.`,
          `A return is ready every ${durationText(economy.taxes.returnDays * economy.businessRules.dayMs)}. Until you file it you can't buy or upgrade, but everything keeps earning.`,
          `Report nothing and you pay nothing now, with a ${bpsPercent(economy.taxes.auditChanceBps)} chance of an audit. An audit collects the tax and a fine of ${economy.taxes.fineMultiplier} times the tax.`,
          `If cash runs short the rest becomes debt, paid from ${bpsPercent(economy.taxes.recoveryBps)} of what you receive. There is no interest and nothing is sold.`,
        ],
});

const accountant: HelpWriter = ({ accountant: rules }) => ({
  id: 'accountant',
  title: 'The accountant',
  summary: 'Never file a return again',
  points:
    rules === undefined
      ? []
      : [
          `Hire ${rules.name} from Taxes. They report every return in full, also while you are away.`,
          `The fee is ${bpsPercent(rules.feeBps)} of the tax, and at least ${dollarText(rules.minFeeCents)}.`,
          'When cash does not cover it they wait, and you can still file yourself.',
        ],
});

const ads: HelpWriter = ({ adRewards, purchases }) => ({
  id: 'ads_and_shop',
  title: 'Ads and the Shop',
  summary: 'What an ad can earn, and what you can buy',
  points: [
    'Reward ads start only when you press their button, which says what you get: doubled earnings after a break, an incident ended, new auction lots and more.',
    `The daily briefcase pays ${adRewards.briefcaseMinutes} minutes of your income. A Rush day doubles one business's profit.`,
    `The Golden wallet makes every tap pay ${purchases.goldenWalletTapMultiplier} times as much for good. Remove ads ends the ads you did not ask for.`,
    'Purchases stay yours after a reset and can be restored in Settings.',
  ],
});

const saving: HelpWriter = () => ({
  id: 'saving',
  title: 'Saving and starting over',
  summary: 'Where your progress is kept',
  points: [
    'The game saves itself on this device as you play. There is no account.',
    'Deleting the app deletes the save.',
    'Reset in Settings starts a new game. It cannot be undone.',
  ],
});

export const MONEY_TOPICS: readonly HelpWriter[] = [taxes, accountant, ads, saving];
