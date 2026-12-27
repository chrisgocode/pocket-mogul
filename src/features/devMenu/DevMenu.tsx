import { buildDetails } from '@/bootstrap/devTools';
import { Button } from '@/ui/Button';
import { ListRow } from '@/ui/ListRow';
import { Section } from '@/ui/Section';
import { AppText } from '@/ui/Typography';

import { DEV_ACTION_GROUPS } from './devActions';
import { DevActionButtons } from './DevActionButtons';
import { useDevEdit } from './useDevEdit';

export function DevMenu({ onClose }: { onClose: () => void }) {
  const { refusal, run } = useDevEdit();
  const build = buildDetails();
  return (
    <>
      <AppText variant="title">Dev menu</AppText>
      <AppText muted>Every change is saved and restarts the game.</AppText>
      {refusal === undefined ? null : <AppText accessibilityLiveRegion="polite">{refusal}</AppText>}
      {DEV_ACTION_GROUPS.map((group) => (
        <Section key={group.title} title={group.title} note={group.note}>
          <DevActionButtons actions={group.actions} onRun={run} />
        </Section>
      ))}
      <Section title="This build">
        <ListRow title="Version" subtitle={build.version} />
        <ListRow title="Channel" subtitle={build.channel} />
        <ListRow title="Update" subtitle={build.update} />
        <ListRow title="Runtime" subtitle={build.runtime} />
      </Section>
      <Button label="Close" variant="secondary" onPress={onClose} />
    </>
  );
}
