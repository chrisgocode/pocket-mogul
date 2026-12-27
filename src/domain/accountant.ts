import type { AccountantRules } from './accountantRules';
import type { CommandResult } from './commands';
import type { GameState } from './gameState';
import { moneyCents, type MoneyCents } from './money';
import { debtCents } from './tax/assessment';
import { fileTaxReturn } from './tax/filing';
import { TAX_BPS, type TaxRules } from './tax/types';

const FILINGS_KEPT = 10;

type Practice = { readonly accountant: AccountantRules; readonly taxes: TaxRules };

export type AccountantBill = {
  readonly returnId: number;
  readonly taxCents: MoneyCents;
  readonly feeCents: MoneyCents;
  readonly neededCents: MoneyCents;
};

export function accountantFee(taxCents: MoneyCents, rules: AccountantRules): MoneyCents {
  const share = (taxCents * BigInt(rules.feeBps)) / TAX_BPS;
  return share > rules.minFeeCents ? moneyCents(share) : rules.minFeeCents;
}

export function accountantBill(
  state: GameState,
  rules: AccountantRules,
): AccountantBill | undefined {
  const { tax } = state;
  if (tax.status !== 'active') return undefined;
  const statement = tax.returns.find((r) => r.filing.status === 'unfiled');
  if (statement === undefined) return undefined;
  const { id: returnId, amountCents: taxCents } = statement;
  const feeCents = accountantFee(taxCents, rules);
  return {
    returnId,
    taxCents,
    feeCents,
    neededCents: moneyCents(taxCents + feeCents + debtCents(tax)),
  };
}

function filedNext(state: GameState, { accountant, taxes }: Practice): GameState | undefined {
  const bill = accountantBill(state, accountant);
  if (bill === undefined || state.cashCents < bill.neededCents) return undefined;
  const { returnId, taxCents, feeCents } = bill;
  const filed = fileTaxReturn(state, {
    returnId,
    method: 'honest',
    revision: state.revision,
    rules: taxes,
  });
  if (!filed.ok) return undefined;
  const filing = { returnId, atMs: state.clock.simulationMs, taxCents, feeCents };
  return {
    ...filed.state,
    cashCents: moneyCents(filed.state.cashCents - feeCents),
    accountant: {
      ...state.accountant,
      filings: [filing, ...state.accountant.filings].slice(0, FILINGS_KEPT),
    },
  };
}

export function withAccountantFilings(state: GameState, practice: Practice): GameState {
  if (state.accountant.status === 'none') return state;
  const filed = filedNext(state, practice);
  return filed === undefined ? state : withAccountantFilings(filed, practice);
}

export function applyHireAccountant(
  state: GameState,
  rules: AccountantRules | undefined,
): CommandResult {
  if (rules === undefined || state.tax.status !== 'active')
    return { ok: false, error: 'TAX_RETURN_UNAVAILABLE' };
  return withStatus(state, 'hired');
}

export const applyDismissAccountant = (state: GameState): CommandResult =>
  withStatus(state, 'none');

function withStatus(state: GameState, status: 'none' | 'hired'): CommandResult {
  return {
    ok: true,
    state: { ...state, accountant: { ...state.accountant, status } },
    cashChangeCents: moneyCents(0),
  };
}
