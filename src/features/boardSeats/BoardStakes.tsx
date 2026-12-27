import { useRouter } from 'expo-router';

import type { BoardStake } from '@/application/boardSeatView';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { LogoMark } from '@/ui/LogoMark';
import { Section } from '@/ui/Section';

import { stakeText } from './boardFormat';

function stakeRow(stake: BoardStake, short: ReturnType<typeof useMoneyFormat>['short']) {
  const { seat, next } = stake;
  if (seat !== undefined)
    return {
      subtitle: `${seat.title} · ${stakeText(stake)}`,
      value: `${short(seat.perHourCents)}/hr`,
      detail: next === undefined ? 'Highest seat' : `${next.title} at ${next.percent}%`,
    };
  if (next === undefined) return { subtitle: stakeText(stake) };
  return {
    subtitle: `You own ${stakeText(stake)} · pays ${short(next.perHourCents)}/hr`,
    value: short(next.costCents),
    detail: `to ${next.percent}%`,
  };
}

export function BoardStakes({
  title,
  note,
  stakes,
}: {
  title: string;
  note: string;
  stakes: readonly BoardStake[];
}) {
  const router = useRouter();
  const { short } = useMoneyFormat();
  if (stakes.length === 0) return null;
  return (
    <Section title={title} note={note}>
      <Card>
        {stakes.map((stake) => (
          <ListRow
            key={stake.stock.id}
            leading={<LogoMark logo={stake.stock.logo} />}
            title={stake.stock.name}
            {...stakeRow(stake, short)}
            onPress={() =>
              router.push({ pathname: '/markets/[assetId]', params: { assetId: stake.stock.id } })
            }
          />
        ))}
      </Card>
    </Section>
  );
}
