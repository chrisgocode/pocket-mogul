import { StyleSheet, View } from 'react-native';

import type { ChoiceView } from '@/application/dilemmaView';
import { formatMoneyExact } from '@/domain/money';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Typography';
import { spacing } from '@/ui/tokens';

import { choiceText } from './dilemmaFormat';

export function DilemmaChoiceRow({
  choice,
  onChoose,
}: {
  choice: ChoiceView;
  onChoose: (choice: ChoiceView) => void;
}) {
  const short = choice.standing === 'short';
  return (
    <View style={styles.choice}>
      <Button label={choice.label} disabled={short} onPress={() => onChoose(choice)} />
      <AppText variant="caption" muted style={styles.effect}>
        {choiceText(choice)}
      </AppText>
      {short ? (
        <AppText variant="caption" style={styles.effect}>
          {`Needs ${formatMoneyExact(choice.costCents)} in the treasury`}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  choice: { gap: spacing.xs },
  effect: { textAlign: 'center' },
});
