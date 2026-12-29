import type { SaveEdit } from '@/application/devMenu/saveEdits';
import { dollars } from '@/domain/money';

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const BUSINESS_DAY_MINUTES = 10;
const FULL_ABSENCE_HOURS = 8;
const DAY_HOURS = 24;
const SHORT_LAPSE_DAYS = 3;
const LONG_LAPSE_DAYS = 30;

export type DevAction = { readonly label: string; readonly edit: SaveEdit };

export type DevActionGroup = {
  readonly title: string;
  readonly note: string;
  readonly actions: readonly DevAction[];
};

const skip = (label: string, ms: number): DevAction => ({ label, edit: { type: 'skipTime', ms } });

const cash = (label: string, amount: string): DevAction => ({
  label,
  edit: { type: 'addCash', cents: dollars(amount) },
});

export const DEV_ACTION_GROUPS: readonly DevActionGroup[] = [
  {
    title: 'Add cash',
    note: 'Unlocks anything the new net worth reaches.',
    actions: [
      cash('+$10K', '10,000'),
      cash('+$1M', '1,000,000'),
      cash('+$1B', '1,000,000,000'),
      cash('+$1T', '1,000,000,000,000'),
    ],
  },
  {
    title: 'Skip time',
    note: 'Counts as time away, so the offline earnings limit applies.',
    actions: [
      skip('10 min', BUSINESS_DAY_MINUTES * MINUTE_MS),
      skip('1 hour', HOUR_MS),
      skip('8 hours', FULL_ABSENCE_HOURS * HOUR_MS),
      skip('1 day', DAY_HOURS * HOUR_MS),
      skip('3 days', SHORT_LAPSE_DAYS * DAY_HOURS * HOUR_MS),
      skip('30 days', LONG_LAPSE_DAYS * DAY_HOURS * HOUR_MS),
    ],
  },
  {
    title: 'Events',
    note: 'Both need a business you already own.',
    actions: [
      { label: 'Start a downturn', edit: { type: 'startDownturn' } },
      { label: 'Ask the question again', edit: { type: 'askDilemmaAgain' } },
    ],
  },
  {
    title: 'Limits and tips',
    note: 'Clears daily ad limits and ad timing, or first-visit tips.',
    actions: [
      { label: 'Reset ad limits', edit: { type: 'resetAdLimits' } },
      { label: 'Show tips again', edit: { type: 'showTipsAgain' } },
    ],
  },
];
