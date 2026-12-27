import type { MoneyCents } from './money';

export type AccountantRules = {
  readonly feeBps: number;
  readonly minFeeCents: MoneyCents;
};

export type AccountantFiling = {
  readonly returnId: number;
  readonly atMs: number;
  readonly taxCents: MoneyCents;
  readonly feeCents: MoneyCents;
};

export type Accountant = {
  readonly status: 'none' | 'hired';
  readonly filings: readonly AccountantFiling[];
};

export const NO_ACCOUNTANT: Accountant = { status: 'none', filings: [] };

export type AccountantCommand =
  | { readonly type: 'HireAccountant' }
  | { readonly type: 'DismissAccountant' };
