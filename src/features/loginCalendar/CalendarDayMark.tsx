import type { CalendarDayView } from '@/application/loginCalendarView';
import { Icon } from '@/ui/Icons';
import { AppText } from '@/ui/Typography';
import { colors, size } from '@/ui/tokens';

export function CalendarDayMark({ day }: { day: CalendarDayView }) {
  if (day.status === 'claimed')
    return <Icon name="check" color={colors.gain} size={size.iconSmall} />;
  if (day.kind === 'piece')
    return <Icon name="collection" color={colors.gold} size={size.iconSmall} />;
  return (
    <AppText variant="caption" muted={day.status === 'later'}>
      {String(day.day)}
    </AppText>
  );
}
