import type { Content, Stock } from '@/content';
import {
  seatFor,
  seatSalaryPerMinuteCents,
  seatShares,
  type BoardCompany,
  type BoardSeat,
} from '@/domain/boardSeats';
import type { GameState } from '@/domain/gameState';
import {
  moneyCents,
  quantityMicrounits,
  type MoneyCents,
  type QuantityMicrounits,
} from '@/domain/money';
import { sortedBy } from '@/domain/sortedBy';
import { quoteTrade, type TradeQuote } from '@/domain/tradeQuotes';
import { findInstrument, positionOf, tradePricing } from '@/domain/trades';

import { boardRules, tradeEconomy } from './economy';
import type { GameSnapshot } from './game';

const BPS = 10_000n;
const MINUTES_PER_HOUR = 60n;
const CLOSEST_SEATS = 3;

export type SeatTerms = {
  readonly title: string;
  readonly percent: number;
  readonly perHourCents: MoneyCents;
};

export type NextSeat = SeatTerms & {
  readonly sharesToGo: QuantityMicrounits;
  readonly costCents: MoneyCents;
};

export type BoardStake = {
  readonly stock: Stock;
  readonly shares: QuantityMicrounits;
  readonly stakeBps: number;
  readonly seat: SeatTerms | undefined;
  readonly next: NextSeat | undefined;
};

type Board = { readonly company: BoardCompany; readonly seats: readonly BoardSeat[] };

const termsOf = (seat: BoardSeat, company: BoardCompany): SeatTerms => ({
  title: seat.title,
  percent: seat.percent,
  perHourCents: moneyCents(seatSalaryPerMinuteCents(seat, company) * MINUTES_PER_HOUR),
});

function boardOf(content: Content, stockId: string): Board | undefined {
  const { companies, seats } = boardRules(content);
  const company = companies.find(({ id }) => id === stockId);
  return company && { company, seats };
}

function nextSeat(
  state: GameState,
  { company, seats, content }: Board & { readonly content: Content },
): NextSeat | undefined {
  const { quantity } = positionOf(state, company.id);
  const seat = seats.find((each) => quantity < seatShares(each, company));
  const economy = tradeEconomy(content, state);
  const instrument = findInstrument(economy, company.id);
  if (seat === undefined || instrument === undefined) return undefined;
  const sharesToGo = quantityMicrounits(seatShares(seat, company) - quantity);
  const quote = quoteTrade(
    { side: 'buy', quantity: sharesToGo },
    tradePricing(state, { instrument, economy }),
  );
  return {
    ...termsOf(seat, company),
    sharesToGo,
    costCents: moneyCents(quote.notionalCents + quote.feeCents),
  };
}

export function selectBoardStake(
  { state }: GameSnapshot,
  { stock, content }: { readonly stock: Stock; readonly content: Content },
): BoardStake | undefined {
  const board = boardOf(content, stock.id);
  if (board === undefined) return undefined;
  const { quantity } = positionOf(state, stock.id);
  const seat = seatFor(quantity, board);
  return {
    stock,
    shares: board.company.shares,
    stakeBps: Number((quantity * BPS) / board.company.shares),
    seat: seat && termsOf(seat, board.company),
    next: nextSeat(state, { ...board, content }),
  };
}

export type BoardSeatsView = {
  readonly perHourCents: MoneyCents;
  readonly held: readonly BoardStake[];
  readonly closest: readonly BoardStake[];
};

const costOf = ({ next }: BoardStake) => next?.costCents ?? moneyCents(0);
const payOf = ({ seat }: BoardStake) => seat?.perHourCents ?? moneyCents(0);

export function selectBoardSeats(snapshot: GameSnapshot, content: Content): BoardSeatsView {
  const stakes = content.stocks.flatMap(
    (stock) => selectBoardStake(snapshot, { stock, content }) ?? [],
  );
  const held = stakes.filter(({ seat }) => seat !== undefined);
  return {
    perHourCents: moneyCents(held.reduce((sum, stake) => sum + payOf(stake), 0n)),
    held: sortedBy(held, (stake, other) => payOf(stake) > payOf(other)),
    closest: sortedBy(
      stakes.filter(({ seat }) => seat === undefined),
      (stake, other) => costOf(stake) < costOf(other),
    ).slice(0, CLOSEST_SEATS),
  };
}

export type SeatChange = {
  readonly before: SeatTerms | undefined;
  readonly after: SeatTerms | undefined;
};

export function selectSeatChange(
  { state }: GameSnapshot,
  trade: { readonly assetId: string; readonly quote: TradeQuote; readonly content: Content },
): SeatChange | undefined {
  const board = boardOf(trade.content, trade.assetId);
  if (board === undefined) return undefined;
  const { quantity } = positionOf(state, trade.assetId);
  const { side, quantity: traded } = trade.quote;
  const left = quantityMicrounits(side === 'buy' ? quantity + traded : quantity - traded);
  const before = seatFor(quantity, board);
  const after = seatFor(left, board);
  if (before === after) return undefined;
  return {
    before: before && termsOf(before, board.company),
    after: after && termsOf(after, board.company),
  };
}
