import type { CompanyEarning } from '@/domain/acquisitions';
import type { GameState } from '@/domain/gameState';
import type { MoneyCents } from '@/domain/money';
import { recordWholeTaxReceipt } from '@/domain/tax/ledger';
import { BOARD_TAX_SOURCE, companyTaxSource } from '@/domain/tax/sources';

type CompanyIncome = {
  readonly companyEarnings: readonly CompanyEarning[];
  readonly salariesCents: MoneyCents;
};

export function recordCompanyAccounting(
  state: GameState,
  { companyEarnings, salariesCents }: CompanyIncome,
): GameState {
  const receipts = [
    ...companyEarnings.map(({ mogulId, earnedCents }) => ({
      source: companyTaxSource(mogulId),
      earnedCents,
    })),
    { source: BOARD_TAX_SOURCE, earnedCents: salariesCents },
  ];
  const tax = receipts.reduce(
    (ledger, { source, earnedCents }) =>
      ledger.status !== 'active' || earnedCents === 0n
        ? ledger
        : recordWholeTaxReceipt(ledger, {
            source,
            grossCents: earnedCents,
            profitCents: earnedCents,
          }),
    state.tax,
  );
  return { ...state, tax };
}
