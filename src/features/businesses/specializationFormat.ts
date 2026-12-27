import type { PathOption } from '@/application/specializationView';
import type { SpecializationPath } from '@/domain/business/specializationRules';
import { formatMoneyExact, type MoneyCents } from '@/domain/money';
import type { ActionSheetText } from '@/features/game/ActionSheet';
import { formatCashChange } from '@/features/game/priceFormat';

import { spent } from './businessFormat';

export const PATH_NAMES: Readonly<Record<SpecializationPath, string>> = {
  steady: 'Steady',
  boom_and_bust: 'Boom and bust',
  recession_proof: 'Recession-proof',
};

export const PATH_NOTES: Readonly<Record<SpecializationPath, string>> = {
  steady: 'A little more all the time, and a softer landing',
  boom_and_bust: 'The most in good times, and the hardest fall',
  recession_proof: 'What people still buy when times are hard',
};

const signed = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

export const effectText = ({ normalPercent, slumpPercent }: Omit<PathOption, 'path'>) =>
  `Normal times ${signed(normalPercent)} · Downturn ${signed(slumpPercent)}`;

export function pathText(option: PathOption, costCents: MoneyCents): ActionSheetText {
  return {
    title: `Go ${PATH_NAMES[option.path].toLowerCase()}`,
    lines: [
      { label: 'Treasury change', value: formatCashChange(spent(costCents)) },
      { label: 'Profit in normal times', value: signed(option.normalPercent) },
      { label: 'Profit in a downturn', value: signed(option.slumpPercent) },
      { label: 'Later', value: 'Changing path costs treasury cash' },
    ],
    confirmLabel:
      costCents === 0n ? 'Confirm path' : `Confirm path · ${formatMoneyExact(costCents)}`,
  };
}
