import { selectBoardStake } from '@/application/boardSeatView';
import { getContent, type Stock } from '@/content';
import { formatMoneyExact, formatQuantity } from '@/domain/money';
import { useGameSnapshot } from '@/features/game/GameContext';
import { Card } from '@/ui/Card';
import { DetailLine } from '@/ui/DetailLine';
import { AppText } from '@/ui/Typography';

import { stakeText } from './boardFormat';
import { NextSeatDetails } from './NextSeatDetails';

export function BoardSeatCard({ stock }: { stock: Stock }) {
  const stake = selectBoardStake(useGameSnapshot(), { stock, content: getContent() });
  if (stake === undefined) return null;
  const { seat, next } = stake;
  return (
    <Card>
      <AppText variant="heading" accessibilityRole="header">
        {seat === undefined ? 'Board seats' : `Your seat: ${seat.title}`}
      </AppText>
      <DetailLine
        label={`Your stake in ${formatQuantity(stake.shares)} shares`}
        value={stakeText(stake)}
        emphasis
      />
      {seat === undefined ? null : (
        <DetailLine label="Salary" value={`${formatMoneyExact(seat.perHourCents)}/hr`} />
      )}
      {next === undefined ? (
        <AppText muted>This is the highest seat on the board.</AppText>
      ) : (
        <NextSeatDetails stake={stake} next={next} />
      )}
    </Card>
  );
}
