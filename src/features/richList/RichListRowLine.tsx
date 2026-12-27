import { StyleSheet, View } from 'react-native';

import type { RichListRow } from '@/application/richListView';
import { formatMoneyCompact, formatRatePerMinute } from '@/domain/money';
import { ListRow } from '@/ui/ListRow';
import { colors, radius, spacing } from '@/ui/tokens';

import type { Buyout } from './buyoutAction';
import { RichListPlace } from './RichListPlace';

function companyText(row: RichListRow): string | undefined {
  if (row.who === 'player') return undefined;
  const { company } = row;
  if (company.status === 'owned')
    return `Yours · ${formatRatePerMinute(company.incomePerMinuteCents)}`;
  return company.status === 'forSale' ? `Buy ${formatMoneyCompact(company.priceCents)}` : undefined;
}

function subtitleOf(row: RichListRow): string {
  return row.who === 'player' ? row.sector : `${row.company.name} · ${row.sector}`;
}

export function RichListRowLine({
  row,
  onBuy,
}: {
  row: RichListRow;
  onBuy: (buyout: Buyout) => void;
}) {
  const fortune = formatMoneyCompact(row.fortuneCents);
  const subtitle = subtitleOf(row);
  const detail = companyText(row);
  const label = [`Number ${row.place}`, row.name, subtitle, fortune, detail];
  return (
    <View style={row.who === 'player' ? styles.player : undefined}>
      <ListRow
        leading={<RichListPlace row={row} />}
        title={row.name}
        titleTone={row.nameTone}
        subtitle={subtitle}
        value={fortune}
        detail={detail}
        accessibilityLabel={label.filter((part) => part !== undefined).join(', ')}
        onPress={
          row.who === 'mogul' && row.company.status === 'forSale'
            ? () => onBuy({ mogulId: row.id, mogulName: row.name, company: row.company })
            : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  player: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
  },
});
