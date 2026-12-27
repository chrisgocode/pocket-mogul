import { StyleSheet, View } from 'react-native';

import type { RichListRow } from '@/application/richListView';
import { Icon } from '@/ui/Icons';
import { AppText } from '@/ui/Typography';
import { colors, spacing } from '@/ui/tokens';

export function RichListPlace({ row }: { row: RichListRow }) {
  const bought = row.who === 'mogul' && row.company.status === 'owned';
  return (
    <View style={styles.place}>
      {bought ? (
        <Icon name="goals" color={colors.gold} />
      ) : (
        <AppText variant="number" muted={row.who === 'mogul'} style={styles.number}>
          {String(row.place)}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  place: { width: spacing.xl, alignItems: 'center' },
  number: { textAlign: 'center' },
});
