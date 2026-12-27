import { StyleSheet, View } from 'react-native';

import { alertText, type AlertLine } from '@/application/priceAlertView';
import { useGame } from '@/features/game/GameContext';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Typography';
import { spacing } from '@/ui/tokens';

export function WaitingAlertRow({ line }: { line: AlertLine }) {
  const game = useGame();
  const { assetId, direction } = line.alert;
  const text = alertText(line.alert);
  const remove = () =>
    void game.dispatch({
      id: game.createCommandId(),
      command: { type: 'RemovePriceAlert', assetId, direction },
    });
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="heading">{line.asset.name}</AppText>
        <AppText variant="caption" muted>
          {text}
        </AppText>
      </View>
      <Button
        label="Remove"
        accessibilityLabel={`Remove the alert for ${line.asset.name}, ${text}`}
        variant="secondary"
        size="compact"
        onPress={remove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1, gap: 2 },
});
