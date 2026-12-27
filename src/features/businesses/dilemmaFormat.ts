import type { ChoiceView, EffectView } from '@/application/dilemmaView';
import type { Business } from '@/content';
import type { MoneyCents } from '@/domain/money';
import type { ActionSheetText } from '@/features/game/ActionSheet';
import { formatCashChange } from '@/features/game/priceFormat';

import { dayCount } from './businessFormat';

type Lasting = Pick<EffectView, 'profitPercent' | 'days'>;

const WHOLE = 100;

function profitText({ profitPercent, days }: Lasting): string {
  return `Profit ${profitPercent > 0 ? '+' : ''}${profitPercent}% for ${dayCount(days)}`;
}

function effectText(effect: EffectView): string {
  const parts = [
    effect.treasuryCents === 0n ? undefined : `Treasury ${formatCashChange(effect.treasuryCents)}`,
    effect.days === 0 ? undefined : profitText(effect),
  ].filter((part) => part !== undefined);
  return parts.join(' · ');
}

export function choiceText(choice: ChoiceView): string {
  if (choice.kind === 'sure') return effectText(choice.effect);
  return [
    `${choice.chancePercent}% chance: ${effectText(choice.won)}`,
    `Otherwise: ${effectText(choice.lost)}`,
  ].join('\n');
}

export function choiceSheetText(choice: ChoiceView, business: Business): ActionSheetText {
  const outcomes =
    choice.kind === 'sure'
      ? [{ label: 'What happens', value: effectText(choice.effect) }]
      : [
          { label: `${choice.chancePercent}% chance`, value: effectText(choice.won) },
          { label: `${WHOLE - choice.chancePercent}% chance`, value: effectText(choice.lost) },
        ];
  return {
    title: choice.label,
    lines: [{ label: 'Business', value: business.name }, ...outcomes],
    confirmLabel: 'Confirm decision',
  };
}

export function resultText(result: Lasting & { treasuryChangeCents: MoneyCents }): string {
  return effectText({ ...result, treasuryCents: result.treasuryChangeCents });
}
