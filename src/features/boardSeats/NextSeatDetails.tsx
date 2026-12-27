import type { BoardStake, NextSeat } from '@/application/boardSeatView';
import { formatMoneyExact, formatQuantity } from '@/domain/money';
import { DetailLine } from '@/ui/DetailLine';
import { ProgressBar } from '@/ui/ProgressBar';

const BPS_PER_PERCENT = 100;

export function NextSeatDetails({ stake, next }: { stake: BoardStake; next: NextSeat }) {
  return (
    <>
      <ProgressBar fraction={stake.stakeBps / BPS_PER_PERCENT / next.percent} />
      <DetailLine
        label={`${next.title} at ${next.percent}%`}
        value={`${formatMoneyExact(next.perHourCents)}/hr`}
      />
      <DetailLine
        label={`${formatQuantity(next.sharesToGo)} shares to go`}
        value={`About ${formatMoneyExact(next.costCents)}`}
      />
    </>
  );
}
