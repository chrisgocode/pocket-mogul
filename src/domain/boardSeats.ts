import { moneyCents, type MoneyCents, type QuantityMicrounits } from './money';
import type { Position } from './tradeQuotes';

const PERCENT = 100n;
const BPS = 10_000n;
const MINUTES_PER_HOUR = 60n;

export type BoardSeat = {
  readonly percent: number;
  readonly title: string;
  readonly salaryBps: number;
};

export type BoardCompany = {
  readonly id: string;
  readonly shares: QuantityMicrounits;
  readonly valueCents: MoneyCents;
};

export type BoardRules = {
  readonly seats: readonly BoardSeat[];
  readonly companies: readonly BoardCompany[];
};

export const NO_BOARDS: BoardRules = { seats: [], companies: [] };

export type BoardSalary = { readonly id: string; readonly ratePerMinuteCents: MoneyCents };

export function seatShares(seat: BoardSeat, { shares }: BoardCompany): bigint {
  const needed = shares * BigInt(seat.percent);
  return (needed + PERCENT - 1n) / PERCENT;
}

export function seatFor(
  quantity: QuantityMicrounits,
  board: { readonly company: BoardCompany; readonly seats: readonly BoardSeat[] },
): BoardSeat | undefined {
  return board.seats.reduce<BoardSeat | undefined>(
    (best, seat) => (quantity >= seatShares(seat, board.company) ? seat : best),
    undefined,
  );
}

export function seatSalaryPerMinuteCents(seat: BoardSeat, { valueCents }: BoardCompany) {
  return moneyCents((valueCents * BigInt(seat.salaryBps)) / BPS / MINUTES_PER_HOUR);
}

export function boardSalaries(
  positions: readonly Position[],
  { companies, seats }: BoardRules,
): BoardSalary[] {
  return positions.flatMap(({ instrumentId, quantity }) => {
    const company = companies.find(({ id }) => id === instrumentId);
    const seat = company && seatFor(quantity, { company, seats });
    if (company === undefined || seat === undefined) return [];
    return [{ id: instrumentId, ratePerMinuteCents: seatSalaryPerMinuteCents(seat, company) }];
  });
}
