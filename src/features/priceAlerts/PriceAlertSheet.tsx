import { StyleSheet } from 'react-native';

import type { ListedAsset } from '@/features/markets/AssetOverview';
import { formatPrice } from '@/domain/money';
import { Button } from '@/ui/Button';
import { DetailLine } from '@/ui/DetailLine';
import { KeyboardSheet } from '@/ui/KeyboardSheet';
import { TextField } from '@/ui/TextField';
import { AppText } from '@/ui/Typography';
import { colors } from '@/ui/tokens';

import { enteredText } from './alertFormat';
import { AlertPresets } from './AlertPresets';
import type { PriceAlertSheetControls } from './usePriceAlertSheet';

export function PriceAlertSheet({
  detail,
  sheet,
}: {
  detail: ListedAsset;
  sheet: PriceAlertSheetControls;
}) {
  const { confirmation, entered } = sheet;
  const { name } = detail.asset;
  const pending = confirmation.status === 'pending';
  return (
    <KeyboardSheet visible={confirmation.status !== 'closed'} onRequestClose={sheet.close}>
      <AppText variant="title" accessibilityRole="header">
        {`Price alert for ${name}`}
      </AppText>
      <DetailLine label="Price now" value={formatPrice(detail.price)} />
      <TextField
        label="Tell me at this price"
        value={sheet.text}
        onChangeText={sheet.enter}
        placeholder="$0.00"
      />
      <AlertPresets onPreset={sheet.preset} />
      <AppText muted>{enteredText(entered, name)}</AppText>
      {confirmation.status === 'failed' ? (
        <AppText accessibilityRole="alert" style={styles.problem}>
          {confirmation.message}
        </AppText>
      ) : null}
      <Button
        label={pending ? 'Saving…' : 'Set alert'}
        onPress={() => void sheet.confirm()}
        disabled={pending || entered.status !== 'ready'}
      />
      <Button label="Cancel" variant="secondary" onPress={sheet.close} disabled={pending} />
    </KeyboardSheet>
  );
}

const styles = StyleSheet.create({ problem: { color: colors.loss } });
