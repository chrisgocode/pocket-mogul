import type { MoneyCents } from './money';

export type ComebackTier = {
  readonly awayDays: number;
  readonly cashBps: number;
  readonly minCashCents: MoneyCents;
};

export type ComebackRules = {
  readonly tiers: readonly ComebackTier[];
  readonly boostPercent: number;
  readonly boostMs: number;
};

export type ComebackGift =
  | { readonly status: 'none' }
  | { readonly status: 'waiting'; readonly awayMs: number };

export type ComebackBoost =
  | { readonly status: 'none' }
  | { readonly status: 'active'; readonly percent: number; readonly endsAtMs: number };

export type Comeback = { readonly gift: ComebackGift; readonly boost: ComebackBoost };

export const NO_COMEBACK_BOOST: ComebackBoost = { status: 'none' };

export const NO_COMEBACK: Comeback = { gift: { status: 'none' }, boost: NO_COMEBACK_BOOST };

export type ClaimComeback = { readonly type: 'ClaimComeback' };

export function comebackBoostPercent({ boost }: Comeback): number {
  return boost.status === 'active' ? boost.percent : 0;
}
