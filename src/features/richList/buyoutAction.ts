import type { MogulCompany } from '@/application/mogulCompanyView';
import type { GameCommand } from '@/domain/commands';
import { formatMoneyExact, formatRatePerMinute, moneyCents } from '@/domain/money';
import type { ActionSheetText } from '@/features/game/ActionSheet';
import { formatCashChange } from '@/features/game/priceFormat';

export type Buyout = {
  readonly mogulId: string;
  readonly mogulName: string;
  readonly company: MogulCompany;
};

export function buyoutCommand({ mogulId, company }: Buyout): GameCommand {
  return { type: 'BuyMogulCompany', mogulId, priceCents: company.priceCents };
}

export function buyoutSheetText({ mogulName, company }: Buyout): ActionSheetText {
  return {
    title: `Buy ${company.name}`,
    lines: [
      { label: 'Cash change', value: formatCashChange(moneyCents(0n - company.priceCents)) },
      {
        label: 'Income',
        value: `+${formatRatePerMinute(company.incomePerMinuteCents, 'full')} before tax`,
      },
      { label: 'Net worth', value: 'Counts at the price you pay' },
      { label: 'Trophy', value: `${mogulName}, kept for good. It cannot be sold` },
    ],
    confirmLabel: `Confirm purchase · ${formatMoneyExact(company.priceCents)}`,
  };
}
