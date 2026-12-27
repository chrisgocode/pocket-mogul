import type { CompanyEarning } from '@/domain/acquisitions';
import type { GameState } from '@/domain/gameState';
import { recordWholeTaxReceipt } from '@/domain/tax/ledger';
import { companyTaxSource } from '@/domain/tax/sources';

export function recordCompanyAccounting(
  state: GameState,
  earnings: readonly CompanyEarning[],
): GameState {
  const tax = earnings.reduce(
    (ledger, { mogulId, earnedCents }) =>
      ledger.status !== 'active' || earnedCents === 0n
        ? ledger
        : recordWholeTaxReceipt(ledger, {
            source: companyTaxSource(mogulId),
            grossCents: earnedCents,
            profitCents: earnedCents,
          }),
    state.tax,
  );
  return { ...state, tax };
}
