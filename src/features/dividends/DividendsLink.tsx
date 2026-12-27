import { useRouter } from 'expo-router';

import { selectDividendIncome } from '@/application/dividendIncomeView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { payoutTiming } from '@/features/markets/marketFormat';
import { ListRow } from '@/ui/ListRow';

export function DividendsLink() {
  const router = useRouter();
  const format = useMoneyFormat();
  const income = selectDividendIncome(useGameSnapshot(), getContent());
  const paying = income.perHourCents > 0n;
  return (
    <ListRow
      variant="card"
      title="Dividends"
      subtitle={
        paying ? `Next payout ${payoutTiming(income.nextPayoutInMs)}` : 'Stocks that pay you cash'
      }
      value={paying ? `${format.short(income.perHourCents)}/hr` : '→'}
      onPress={() => router.push('/markets/dividends')}
    />
  );
}
