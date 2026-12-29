import { StyleSheet, View } from 'react-native';

import type { CalendarDayView } from '@/application/loginCalendarView';
import { colors, radius, size } from '@/ui/tokens';

import { CalendarDayMark } from './CalendarDayMark';

export function CalendarDayCell({ day }: { day: CalendarDayView }) {
  const current = day.status === 'ready' || day.status === 'next';
  return (
    <View style={[styles.cell, day.kind === 'piece' && styles.piece, current && styles.current]}>
      <CalendarDayMark day={day} />
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    height: size.rowBadge,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  piece: { borderColor: colors.gold },
  current: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
});
