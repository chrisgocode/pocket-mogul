import { Stack } from 'expo-router';

import { selectBoardSeats } from '@/application/boardSeatView';
import { getContent } from '@/content';
import { formatMoneyExact } from '@/domain/money';
import { useGameSnapshot } from '@/features/game/GameContext';
import { backLinkOptions } from '@/ui/backLinkOptions';
import { Card } from '@/ui/Card';
import { DetailLine } from '@/ui/DetailLine';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

import { BoardStakes } from './BoardStakes';

const BACK_OPTIONS = backLinkOptions({ href: '/markets', label: 'Markets' });

export function BoardSeatsScreen() {
  const { held, closest, perHourCents } = selectBoardSeats(useGameSnapshot(), getContent());
  return (
    <Screen tone="markets">
      <Stack.Screen options={{ ...BACK_OPTIONS, title: 'Board seats' }} />
      {held.length === 0 ? (
        <EmptyState
          title="No seats yet"
          message="Own enough of a company and it gives you a title and a salary, for as long as you keep the shares."
        />
      ) : (
        <Card>
          <DetailLine
            label="Salaries every market hour"
            value={formatMoneyExact(perHourCents)}
            emphasis
          />
          <DetailLine label="Seats held" value={String(held.length)} />
        </Card>
      )}
      <BoardStakes title="Your seats" note="Salaries are paid as you earn them." stakes={held} />
      <BoardStakes
        title="Closest seats"
        note="What it would cost to reach a first seat at today's price."
        stakes={closest}
      />
    </Screen>
  );
}
