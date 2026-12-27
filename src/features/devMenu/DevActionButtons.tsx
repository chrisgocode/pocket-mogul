import { StyleSheet, View } from 'react-native';

import type { SaveEdit } from '@/application/devMenu/saveEdits';
import { Button } from '@/ui/Button';
import { spacing } from '@/ui/tokens';

import type { DevAction } from './devActions';

export function DevActionButtons({
  actions,
  onRun,
}: {
  actions: readonly DevAction[];
  onRun: (edit: SaveEdit) => void;
}) {
  return (
    <View style={styles.actions}>
      {actions.map(({ label, edit }) => (
        <Button key={label} size="compact" label={label} onPress={() => onRun(edit)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
