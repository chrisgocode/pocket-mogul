import { durationText } from '@/application/clockText';
import type { DownturnOption, RecoveryView, SlumpView } from '@/application/downturnView';
import type { DownturnAnswer } from '@/domain/downturnRules';
import { formatMoneyExact, moneyCents } from '@/domain/money';
import { dayCount } from '@/features/businesses/businessFormat';
import type { ActionSheetText } from '@/features/game/ActionSheet';
import { formatCashChange } from '@/features/game/priceFormat';

export const ANSWER_NAMES: Readonly<Record<DownturnAnswer, string>> = {
  ride_out: 'Ride it out',
  cut_costs: 'Cut costs',
  invest: 'Invest',
};

const ANSWERED: Readonly<Record<SlumpView['answer'], string>> = {
  none: 'Nothing chosen. Without an answer you ride it out, and that costs nothing.',
  ride_out: 'You are riding it out. Profit returns to normal when it passes.',
  cut_costs: 'You cut costs. Growth stays a little slow for a while after it passes.',
  invest: 'You invested. Profit climbs above normal when it passes.',
};

const RECOVERING: Readonly<Record<RecoveryView['answer'], string>> = {
  cut_costs: 'The downturn has passed. Your cuts still hold profit back a little.',
  invest: 'The downturn has passed, and what you invested is paying off.',
};

export const signedPercent = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

export const timeLeft = (endsInMs: number) => `${durationText(endsInMs)} left`;

export const answeredText = (slump: SlumpView) => ANSWERED[slump.answer];

export const recoveringText = (recovery: RecoveryView) => RECOVERING[recovery.answer];

function afterText({ recoveryPercent, recoveryDays }: DownturnOption): string {
  return recoveryDays === 0
    ? 'Back to normal'
    : `Profit ${signedPercent(recoveryPercent)} for ${dayCount(recoveryDays)}`;
}

export function optionText(option: DownturnOption): string {
  const cost =
    option.costCents === 0n ? 'Costs nothing' : `Costs ${formatMoneyExact(option.costCents)}`;
  return [
    cost,
    `During: profit ${signedPercent(option.profitPercent)}`,
    `After: ${afterText(option).toLowerCase()}`,
  ].join(' · ');
}

export function optionSheetText(option: DownturnOption): ActionSheetText {
  return {
    title: ANSWER_NAMES[option.answer],
    lines: [
      { label: 'Cash change', value: formatCashChange(moneyCents(0n - option.costCents)) },
      {
        label: 'Until it passes',
        value: `Profit ${signedPercent(option.profitPercent)} at every business`,
      },
      { label: 'Afterward', value: afterText(option) },
    ],
    confirmLabel: 'Confirm decision',
  };
}
