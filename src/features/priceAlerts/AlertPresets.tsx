import { StyleSheet, View } from 'react-native';

import { Button } from '@/ui/Button';
import { spacing } from '@/ui/tokens';

const PRESETS = [{ percent: -10 }, { percent: -5 }, { percent: 5 }, { percent: 10 }] as const;

export function AlertPresets({ onPreset }: { onPreset: (percent: number) => void }) {
  return (
    <View style={styles.row}>
      {PRESETS.map(({ percent }) => (
        <View key={percent} style={styles.cell}>
          <Button
            label={`${percent > 0 ? '+' : ''}${percent}%`}
            accessibilityLabel={`${Math.abs(percent)}% ${percent > 0 ? 'above' : 'below'} the price now`}
            variant="secondary"
            size="compact"
            onPress={() => onPreset(percent)}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  cell: { flex: 1 },
});
