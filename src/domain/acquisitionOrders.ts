import type { MoneyCents } from './money';

export type BuyMogulCompany = {
  readonly type: 'BuyMogulCompany';
  readonly mogulId: string;
  readonly priceCents: MoneyCents;
};
