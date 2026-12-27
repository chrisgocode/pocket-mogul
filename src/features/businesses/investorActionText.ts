import type { InvestorOfferView, InvestorPartnerView } from '@/application/investorView';
import { formatMoneyExact, type MoneyCents } from '@/domain/money';
import type { ActionSheetText } from '@/features/game/ActionSheet';
import { formatCashChange, formatRateChange } from '@/features/game/priceFormat';

import { spent } from './businessFormat';

function sharedTreasury(treasuryCents: MoneyCents): ActionSheetText['lines'] {
  if (treasuryCents === 0n) return [];
  const value = `${formatMoneyExact(treasuryCents)}, shared too unless you withdraw it first`;
  return [{ label: 'In it now', value }];
}

export function investorOfferText(offer: InvestorOfferView): ActionSheetText {
  const { investor, amountCents, keepPercent } = offer;
  return {
    title: `Take ${investor.name} on board`,
    lines: [
      { label: 'Treasury receives', value: formatCashChange(amountCents) },
      ...sharedTreasury(offer.treasuryCents),
      { label: 'You keep', value: `${keepPercent}% of payouts and withdrawals` },
      { label: 'They get', value: `${investor.sharePercent}% of both` },
      {
        label: 'To your cash',
        value: formatRateChange(offer.cashPerMinuteCents, offer.nextCashPerMinuteCents),
      },
      { label: 'Later', value: 'Buy the share back at any time, and before going public' },
    ],
    confirmLabel: 'Confirm deal',
  };
}

export function buyOutText(partner: InvestorPartnerView): ActionSheetText {
  return {
    title: `Buy out ${partner.name}`,
    lines: [
      { label: 'Cash change', value: formatCashChange(spent(partner.priceCents)) },
      {
        label: 'Treasury change',
        value: `${formatCashChange(spent(partner.treasuryShareCents))}, their share of it`,
      },
      { label: 'You keep', value: '100% of payouts and withdrawals' },
      {
        label: 'To your cash',
        value: formatRateChange(partner.cashPerMinuteCents, partner.nextCashPerMinuteCents),
      },
    ],
    confirmLabel: `Confirm · ${formatMoneyExact(partner.priceCents)}`,
  };
}
