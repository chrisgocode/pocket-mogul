import type { Content } from '@/content';
import { accountantBill } from '@/domain/accountant';
import type { Accountant, AccountantFiling } from '@/domain/accountantRules';
import type { GameState } from '@/domain/gameState';
import { formatMoneyExact, moneyCents, type MoneyCents } from '@/domain/money';

import type { GameSnapshot } from './game';
import type { ReturnStory } from './returnStories';

const BPS_PER_PERCENT = 100;

export type AccountantWork =
  | { readonly status: 'idle' }
  | { readonly status: 'filing_soon'; readonly returnId: number }
  | { readonly status: 'short'; readonly returnId: number; readonly missingCents: MoneyCents };

export type AccountantView = {
  readonly name: string;
  readonly status: Accountant['status'];
  readonly feeText: string;
  readonly work: AccountantWork;
  readonly filings: readonly AccountantFiling[];
};

function workFor(state: GameState, content: Content): AccountantWork {
  const bill = content.accountant && accountantBill(state, content.accountant);
  if (bill === undefined) return { status: 'idle' };
  const { returnId, neededCents } = bill;
  if (state.cashCents >= neededCents) return { status: 'filing_soon', returnId };
  return {
    status: 'short',
    returnId,
    missingCents: moneyCents(neededCents - state.cashCents),
  };
}

export function selectAccountant(
  { state }: GameSnapshot,
  content: Content,
): AccountantView | undefined {
  const { accountant: rules } = content;
  if (rules === undefined || state.tax.status !== 'active') return undefined;
  return {
    name: rules.name,
    status: state.accountant.status,
    feeText: `${rules.feeBps / BPS_PER_PERCENT}% of each return's tax, at least ${formatMoneyExact(rules.minFeeCents)}`,
    work: workFor(state, content),
    filings: state.accountant.filings,
  };
}

export function accountantStory(
  state: GameState,
  { content, creditedMs }: { content: Content; creditedMs: number },
): ReturnStory[] {
  const since = state.clock.simulationMs - creditedMs;
  const filed = state.accountant.filings.filter(({ atMs }) => atMs > since);
  if (content.accountant === undefined || filed.length === 0) return [];
  const tax = filed.reduce((sum, { taxCents }) => sum + taxCents, 0n);
  const fees = filed.reduce((sum, { feeCents }) => sum + feeCents, 0n);
  const returns = filed.length === 1 ? 'a tax return' : `${filed.length} tax returns`;
  return [
    {
      key: 'accountant',
      title: `${content.accountant.name} filed ${returns}`,
      detail: `${formatMoneyExact(moneyCents(tax))} tax and a ${formatMoneyExact(moneyCents(fees))} fee, paid from cash`,
    },
  ];
}
