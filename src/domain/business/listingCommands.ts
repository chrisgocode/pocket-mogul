import type { CommandResult, GameErrorCode } from '@/domain/commands';
import type { GameState } from '@/domain/gameState';
import type { OwnedBusiness } from './owned';
import { moneyCents, quantityMicrounits, type QuantityMicrounits } from '@/domain/money';
import { changed, lookUpOwned, type BusinessOrder } from './commands';
import {
  FLOAT_PERCENTS,
  LISTING_STAGE,
  LISTING_READER_VERSION,
  listingId,
  SHARE_PERCENT,
  TOTAL_SHARES,
} from './listingState';
import { listingPrice } from './listings';
import { valuationCents } from './valuation';

function listingBarrier(owned: OwnedBusiness): GameErrorCode | undefined {
  if (owned.stage < LISTING_STAGE) return 'STAGE_LOCKED';
  if (owned.listing.status === 'listed') return 'ALREADY_OWNED';
  if (owned.investor.status === 'partner') return 'INVESTOR_ABOARD';
  return owned.status === 'closed' ? 'BUSINESS_CLOSED' : undefined;
}

export function applyGoPublic(
  state: GameState,
  order: BusinessOrder & {
    readonly floatPercent: number;
    readonly ticker: string;
    readonly reservedTickers: readonly string[];
  },
): CommandResult {
  const found = lookUpOwned(state, order);
  if (!found.ok) return found;
  const barrier = listingBarrier(found.owned);
  if (barrier !== undefined) return { ok: false, error: barrier };
  if (
    !FLOAT_PERCENTS.some((percent) => percent === order.floatPercent) ||
    !/^[A-Z]{3,5}$/.test(order.ticker) ||
    order.reservedTickers.includes(order.ticker)
  ) {
    return { ok: false, error: 'INVALID_QUANTITY' };
  }
  return listed(state, { ...order, found });
}

function listed(
  state: GameState,
  order: {
    readonly floatPercent: number;
    readonly ticker: string;
    readonly found: Extract<ReturnType<typeof lookUpOwned>, { ok: true }>;
  },
): CommandResult {
  const { owned, pricing } = order.found;
  const value = valuationCents(owned, pricing);
  const proceeds = (value * BigInt(order.floatPercent)) / 100n;
  const sharesHeld = quantityMicrounits(TOTAL_SHARES - BigInt(order.floatPercent) * SHARE_PERCENT);
  const listing = {
    status: 'listed' as const,
    ticker: order.ticker,
    sharesHeld,
    payoutShareRemainder: 0,
  };
  const updated = changed(state, {
    ...owned,
    treasuryCents: moneyCents(owned.treasuryCents + proceeds),
    listing,
  });
  if (!updated.ok) return updated;
  const id = listingId(owned.definitionId);
  const price = listingPrice(moneyCents(value + proceeds), {
    ...state.market,
    businessId: owned.definitionId,
  });
  return {
    ...updated,
    state: {
      ...updated.state,
      minReaderVersion: Math.max(state.minReaderVersion, LISTING_READER_VERSION),
      market: { ...state.market, quotes: { ...state.market.quotes, [id]: price } },
      positions: [...state.positions, retainedPosition({ owned, sharesHeld, id })],
    },
  };
}

function retainedPosition({
  owned,
  sharesHeld,
  id,
}: {
  owned: OwnedBusiness;
  sharesHeld: QuantityMicrounits;
  id: string;
}) {
  return {
    instrumentId: id,
    quantity: sharesHeld,
    remainingBasisCents: moneyCents((owned.capitalizedSpendCents * sharesHeld) / TOTAL_SHARES),
    realizedProfitCents: moneyCents(0),
  };
}
