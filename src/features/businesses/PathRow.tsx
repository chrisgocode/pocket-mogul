import type { PathOption } from '@/application/specializationView';
import { ActionRow } from '@/ui/ActionRow';
import { ListRow } from '@/ui/ListRow';

import { effectText, PATH_NAMES, PATH_NOTES } from './specializationFormat';

export function PathRow({
  option,
  current,
  action,
}: {
  option: PathOption;
  current: boolean;
  action: { label: string; disabled: boolean; onPress: () => void };
}) {
  const name = PATH_NAMES[option.path];
  const subtitle = `${effectText(option)}\n${PATH_NOTES[option.path]}`;
  if (current)
    return <ListRow title={name} titleTone="gold" subtitle={subtitle} value="Your path" />;
  return (
    <ActionRow
      title={name}
      subtitle={subtitle}
      action={{ ...action, icon: 'check', accessibilityLabel: `${name}, ${action.label}` }}
    />
  );
}
