import type { Content, Stock } from '@/content';
import {
  dividendPerHourCents,
  msUntilDividendPayout,
  pendingDividendsCents,
} from '@/domain/dividends';
import type { GameState } from '@/domain/gameState';
import { quoteOf } from '@/domain/market';
import { moneyCents, type MoneyCents, type QuantityMicrounits } from '@/domain/money';
import { sortedBy } from '@/domain/sortedBy';

import { stateWithUnsavedIncome } from './cashView';
import type { GameSnapshot } from './game';

export type DividendPayer = {
  readonly stock: Stock;
  readonly quantity: QuantityMicrounits;
  readonly perHourCents: MoneyCents;
  readonly pendingCents: MoneyCents;
  readonly sharePercent: number;
  readonly yieldBps: number | undefined;
};

export type DividendPick = { readonly stock: Stock; readonly yieldBps: number };

export type DividendIncomeView = {
  readonly perHourCents: MoneyCents;
  readonly pendingCents: MoneyCents;
  readonly nextPayoutInMs: number;
  readonly lifetimeCents: MoneyCents;
  readonly payers: readonly DividendPayer[];
  readonly picks: readonly DividendPick[];
};

const PERCENT = 100n;
const BPS = 10_000n;
const PRICE_MICROS_PER_CENT = 10_000n;
const PICK_COUNT = 3;

function shareOf(part: bigint, whole: bigint): number {
  return whole === 0n ? 0 : Number((part * PERCENT + whole / 2n) / whole);
}

function payersOf(state: GameState, content: Content): DividendPayer[] {
  const paying = state.positions.flatMap((position) => {
    const stock = content.stocks.find((listed) => listed.id === position.instrumentId);
    if (stock === undefined) return [];
    const perHourCents = dividendPerHourCents(
      position.quantity,
      stock.dividendCentsPerSharePerHour,
    );
    return perHourCents === 0n ? [] : [{ stock, position, perHourCents }];
  });
  const total = paying.reduce((sum, payer) => sum + payer.perHourCents, 0n);
  return paying.map(({ stock, position, perHourCents }) => ({
    stock,
    quantity: position.quantity,
    perHourCents,
    pendingCents:
      state.dividendAccruals.find((accrual) => accrual.instrumentId === stock.id)?.pendingCents ??
      moneyCents(0),
    sharePercent: shareOf(perHourCents, total),
    yieldBps:
      position.remainingBasisCents === 0n
        ? undefined
        : Number((perHourCents * BPS) / position.remainingBasisCents),
  }));
}

function picksOf(state: GameState, content: Content): DividendPick[] {
  const heldIds = new Set(
    state.positions
      .filter((position) => position.quantity > 0n)
      .map((position) => position.instrumentId),
  );
  const picks = content.stocks
    .filter((stock) => stock.dividendCentsPerSharePerHour > 0n && !heldIds.has(stock.id))
    .map((stock) => ({
      stock,
      yieldBps: Number(
        (stock.dividendCentsPerSharePerHour * PRICE_MICROS_PER_CENT * BPS) /
          quoteOf(state.market, stock),
      ),
    }));
  return sortedBy(picks, (pick, other) => pick.yieldBps > other.yieldBps).slice(0, PICK_COUNT);
}

export function selectDividendIncome(snapshot: GameSnapshot, content: Content): DividendIncomeView {
  const state = stateWithUnsavedIncome(snapshot, content);
  const payers = sortedBy(
    payersOf(state, content),
    (payer, other) => payer.perHourCents > other.perHourCents,
  );
  return {
    perHourCents: moneyCents(payers.reduce((sum, payer) => sum + payer.perHourCents, 0n)),
    pendingCents: pendingDividendsCents(state.dividendAccruals),
    nextPayoutInMs: msUntilDividendPayout(state.clock.simulationMs),
    lifetimeCents: state.income.dividendEarningsCents,
    payers,
    picks: picksOf(state, content),
  };
}
