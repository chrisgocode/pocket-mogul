import { boardSalaries, seatFor, seatShares, type BoardRules } from './boardSeats';
import { dollars, moneyCents, quantityMicrounits, units } from './money';
import { emptyPosition } from './tradeQuotes';

const company = { id: 'acme', shares: units('1000'), valueCents: dollars('600000') };
const seats = [
  { percent: 10, title: 'Member', salaryBps: 20 },
  { percent: 50, title: 'Chair', salaryBps: 100 },
];
const rules: BoardRules = { seats, companies: [company] };
const holding = (quantity: string, instrumentId = 'acme') => ({
  ...emptyPosition(instrumentId),
  quantity: units(quantity),
});

describe('board seats (STK09)', () => {
  it('needs the whole share of the company, to the last fraction', () => {
    const board = { company, seats };
    expect(seatFor(quantityMicrounits(units('100') - 1n), board)).toBeUndefined();
    expect(seatFor(units('100'), board)?.title).toBe('Member');
    expect(seatFor(units('499.999999'), board)?.title).toBe('Member');
    expect(seatFor(units('5000'), board)?.title).toBe('Chair');
    expect(seatShares(seats[0]!, { ...company, shares: quantityMicrounits(11n) })).toBe(2n);
  });

  it('pays one salary for each company, from the highest seat held', () => {
    expect(boardSalaries([holding('99'), holding('500'), holding('900', 'other')], rules)).toEqual([
      { id: 'acme', ratePerMinuteCents: moneyCents(10_000) },
    ]);
  });
});
