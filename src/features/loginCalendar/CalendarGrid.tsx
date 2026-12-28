import { StyleSheet, View } from 'react-native';

import type { CalendarDayView } from '@/application/loginCalendarView';
import { spacing } from '@/ui/tokens';

import { CalendarDayCell } from './CalendarDayCell';

const DAYS_PER_ROW = 6;

export function CalendarGrid({ days, label }: { days: readonly CalendarDayView[]; label: string }) {
  const rows = Array.from({ length: Math.ceil(days.length / DAYS_PER_ROW) }, (_unused, row) =>
    days.slice(row * DAYS_PER_ROW, (row + 1) * DAYS_PER_ROW),
  );
  return (
    <View style={styles.grid} accessible accessibilityLabel={label}>
      {rows.map((row) => (
        <View key={row[0]?.day} style={styles.row}>
          {row.map((day) => (
            <CalendarDayCell key={day.day} day={day} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.xs },
});
