import { z } from 'zod';

const WHOLE_PERCENT = 100;
const MOST_SALARY_BPS = 1000;

const seat = z.object({
  percent: z.number().int().positive().max(WHOLE_PERCENT),
  title: z.string().min(1),
  salaryBps: z.number().int().positive().max(MOST_SALARY_BPS),
});

export const boardSeatsSchema = z.object({
  seats: z.array(seat).refine(
    (seats) =>
      seats.every((each, index) => {
        const below = seats[index - 1];
        return (
          below === undefined || (each.percent > below.percent && each.salaryBps > below.salaryBps)
        );
      }),
    'Seats go from the smallest stake to the largest, and each pays more',
  ),
  sharesByStock: z.record(z.string(), z.number().int().positive()),
});

export const NO_BOARD_CONTENT = { seats: [], sharesByStock: {} };
