import type { AccountantView } from '@/application/accountantView';
import type { GameCommand } from '@/domain/commands';
import type { ActionSheetText } from '@/features/game/ActionSheet';

export function accountantActionText(
  command: GameCommand,
  view: AccountantView | undefined,
): ActionSheetText | undefined {
  if (view === undefined) return undefined;
  if (command.type === 'DismissAccountant')
    return {
      title: `Dismiss ${view.name}`,
      confirmLabel: 'Dismiss',
      lines: [{ label: 'From now on', value: 'You file every tax return yourself' }],
    };
  if (command.type !== 'HireAccountant') return undefined;
  return {
    title: `Hire ${view.name}`,
    confirmLabel: 'Hire',
    lines: [
      { label: 'Fee', value: view.feeText },
      { label: 'What they do', value: 'Report every return in full as soon as it is ready' },
      { label: 'When cash is short', value: 'They wait, and you can still file it yourself' },
      { label: 'Leaving', value: 'Free, at any time' },
    ],
  };
}
