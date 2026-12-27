import { StyleSheet, View } from 'react-native';

import type { DownturnOption } from '@/application/downturnView';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Typography';
import { spacing } from '@/ui/tokens';

import { ANSWER_NAMES, optionText } from './downturnFormat';

export function DownturnOptionRow({
  option,
  onChoose,
}: {
  option: DownturnOption;
  onChoose: (option: DownturnOption) => void;
}) {
  return (
    <View style={styles.option}>
      <Button
        label={ANSWER_NAMES[option.answer]}
        variant={option.answer === 'ride_out' ? 'secondary' : 'primary'}
        disabled={!option.affordable}
        onPress={() => onChoose(option)}
      />
      <AppText variant="caption" muted style={styles.effect}>
        {optionText(option)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  option: { gap: spacing.xs },
  effect: { textAlign: 'center' },
});
