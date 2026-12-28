import { StyleSheet, View } from 'react-native';

import { selectLoginCalendar } from '@/application/loginCalendarView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { Button } from '@/ui/Button';
import { AppText } from '@/ui/Typography';
import { spacing } from '@/ui/tokens';

import { CalendarGrid } from './CalendarGrid';
import { CalendarPiece } from './CalendarPiece';
import { calendarNote, calendarRewardText } from './calendarText';
import { useClaimCalendarDay } from './useClaimCalendarDay';

export function LoginCalendarCard() {
  const calendar = selectLoginCalendar(useGameSnapshot().state, getContent());
  const claim = useClaimCalendarDay();
  if (calendar.status === 'hidden') return null;
  const { day, days, reward, status } = calendar;
  const place = `Day ${day} of ${days.length}`;
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <AppText variant="title">Login calendar</AppText>
        <AppText variant="caption" muted>
          {place}
        </AppText>
      </View>
      <CalendarGrid days={days} label={`Login calendar, ${place}, ${day - 1} claimed`} />
      {reward.kind === 'piece' ? <CalendarPiece piece={reward} /> : null}
      <AppText variant="caption" muted>
        {calendarNote(calendar)}
      </AppText>
      {status === 'ready' ? (
        <Button
          label={`Claim ${calendarRewardText(calendar)}`}
          accessibilityLabel={`Claim ${calendarRewardText(calendar)} from the login calendar`}
          onPress={claim}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  heading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
});
