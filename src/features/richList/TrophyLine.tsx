import type { TrophyCount } from '@/application/mogulCompanyView';
import { formatRatePerMinute } from '@/domain/money';
import { AppText } from '@/ui/Typography';

export function TrophyLine({ trophies }: { trophies: TrophyCount }) {
  const text =
    trophies.owned === 0
      ? 'Pass a mogul and their company goes up for sale.'
      : `${trophies.owned} of ${trophies.total} companies bought · ${formatRatePerMinute(trophies.incomePerMinuteCents)}`;
  return <AppText>{text}</AppText>;
}
