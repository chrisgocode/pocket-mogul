import { durationText } from '@/application/clockText';

import { bpsPercent, dollarText, type HelpWriter } from './helpTopic';

const MINUTE_MS = 60_000;

const tapping: HelpWriter = ({ economy: { tap, boost } }) => ({
  id: 'tapping',
  title: 'Tapping and your wallet',
  summary: 'Your first cash, and how to make each tap pay more',
  points: [
    `Tap the wallet on Earn for cash. A new wallet pays ${dollarText(tap.baseCents)} a tap.`,
    `Each wallet upgrade adds ${dollarText(tap.perLevelCents)} a tap, up to level ${tap.maxLevel}. Each one costs more than the last.`,
    `Tap Boost makes taps pay ${boost.tapMultiplier} times as much for ${durationText(boost.durationMs)}. It starts only when you press its button, and it changes taps only.`,
    'Finished collection sets can raise tap income for good.',
  ],
});

const away: HelpWriter = ({ economy, purchases }) => ({
  id: 'away',
  title: 'While you are away',
  summary: 'What keeps running with the app closed',
  points: [
    `Businesses, rent, dividends and markets keep going for up to ${durationText(economy.time.offlineCapMs)} after you leave. Then everything pauses until you return.`,
    `The Night manager from the Shop raises that to ${durationText(purchases.nightManagerOfflineCapMs)}.`,
    'The welcome back screen shows what you earned and what happened. The cash is already yours.',
    'Decisions wait for you under Needs attention on Earn.',
  ],
});

const briefing: HelpWriter = ({ briefing: rules }) => ({
  id: 'briefing',
  title: 'Daily briefing',
  summary: 'Small tasks that pay cash each day',
  points: [
    `Earn shows ${rules.tasksPerDay} tasks a day, chosen from things you can already do.`,
    `Claim each reward when its task is done. Finishing them all pays a bonus of at least ${dollarText(rules.minBonusCents)}.`,
    'Rewards grow with your net worth. A missed day costs nothing.',
  ],
});

const calendar: HelpWriter = ({ loginCalendar: { days } }) => ({
  id: 'login_calendar',
  title: 'Login calendar',
  summary: 'A reward for each day you play',
  points: [
    `Claim one reward a day under Daily on Earn, for ${days.length} days. Then it starts again.`,
    'If you miss a day the calendar waits for you. You never lose your place.',
    `${days.filter(({ kind }) => kind === 'piece').length} days give a collection piece you can't buy at auction. If you already have it, you get cash instead.`,
  ],
});

const comeback: HelpWriter = ({ comeback: { tiers, boostPercent, boostMs } }) => ({
  id: 'comeback',
  title: 'Welcome-back gift',
  summary: 'What waits for you after a long break',
  points: [
    `Come back after ${tiers.map(({ awayDays }) => awayDays).join(', ')} days or more and a gift is waiting. A longer break pays more.`,
    `It pays cash that grows with your net worth, and +${boostPercent}% business profit for the next ${durationText(boostMs)}.`,
    'The boost runs in real time, whether the game is open or closed.',
  ],
});

const reminders: HelpWriter = () => ({
  id: 'reminders',
  title: 'Reminders',
  summary: 'Notifications you choose',
  points: [
    'Reminders are off until you turn them on in Settings, where each kind has its own switch.',
    'You get one a day at most, between 9 am and 9 pm.',
    'Price alerts are separate. Turn those on from the Price alerts page.',
  ],
});

const worth: HelpWriter = ({ economy: { tierUnlocks } }) => ({
  id: 'worth',
  title: 'Net worth and tiers',
  summary: 'How wealth is counted, and what it unlocks',
  points: [
    'Net worth is your cash plus what you own: businesses, properties, stocks, coins and collection, minus tax you owe.',
    'Your highest net worth ever is what unlocks things, so a bad day never takes anything away.',
    `Business tier 2 opens at ${dollarText(tierUnlocks[2])}, tier 3 at ${dollarText(tierUnlocks[3])} and tier 4 at ${dollarText(tierUnlocks[4])}.`,
    'Trading opens with your first business.',
  ],
});

const goals: HelpWriter = ({ goals: list, ranks }) => ({
  id: 'goals',
  title: 'Goals and ranks',
  summary: 'Milestones that pay once',
  points: [
    `There are ${list.length} goals. Reaching one earns its badge, and its cash reward waits until you claim it.`,
    'Pin a goal to keep it in view on Earn.',
    `Your rank comes from your highest net worth: ${ranks.map(({ title }) => title).join(', ')}.`,
  ],
});

const richList: HelpWriter = ({ moguls, acquisitions }) => ({
  id: 'rich_list',
  title: 'The Rich List',
  summary: 'Pass the moguls, then buy their companies',
  points: [
    `${moguls.length} moguls are ranked by fortune, and theirs move every business day. You are ranked by your highest net worth.`,
    `Once you have passed a mogul you can buy their company for ${bpsPercent(acquisitions.priceBps)} of their fortune.`,
    `It pays you a fixed income for good and earns its price back in ${durationText(acquisitions.paybackMinutes * MINUTE_MS)}.`,
  ],
});

export const START_TOPICS: readonly HelpWriter[] = [
  tapping,
  away,
  briefing,
  calendar,
  comeback,
  reminders,
  worth,
  goals,
  richList,
];
