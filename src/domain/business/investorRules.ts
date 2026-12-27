import type { MoneyCents } from '@/domain/money';

export const INVESTOR_STAGE = 2;

export type Investor = {
  readonly id: string;
  readonly name: string;
  readonly about: string;
  readonly sharePercent: number;
  readonly pricePercent: number;
};

export type InvestorRules = {
  readonly buyBackPercent: number;
  readonly list: readonly Investor[];
};

export type InvestorStake =
  | { readonly status: 'none' }
  | { readonly status: 'left' }
  | {
      readonly status: 'partner';
      readonly investorId: string;
      readonly sharePercent: number;
      readonly investedCents: MoneyCents;
      readonly receivedCents: MoneyCents;
      readonly shareRemainder: number;
    };

export const NO_INVESTOR: InvestorStake = { status: 'none' };
