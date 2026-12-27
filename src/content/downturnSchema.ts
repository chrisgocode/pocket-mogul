import { z } from 'zod';

const MOST_SLUMP_PERCENT = -50;
const MOST_RECOVERY_PERCENT = 50;

const days = z.number().int().positive();
const slumpPercent = z.number().int().min(MOST_SLUMP_PERCENT).max(-1);
const dayRange = z
  .tuple([days, days])
  .readonly()
  .refine(([min, max]) => min <= max, 'A range of days must not run backward');

const headline = z.object({ title: z.string().min(1), story: z.string().min(1) });

export const downturnSchema = z
  .object({
    cycleDays: days,
    startDays: dayRange,
    lengthDays: dayRange,
    slumpPercent,
    cutCosts: z.object({ slumpPercent, recoveryPercent: slumpPercent }),
    invest: z.object({
      costDays: days,
      recoveryPercent: z.number().int().positive().max(MOST_RECOVERY_PERCENT),
      recoveryDays: days,
    }),
    headlines: z.array(headline).min(1),
  })
  .refine(
    ({ startDays: [earliest, latest], lengthDays: [, longest], ...rules }) =>
      latest < rules.cycleDays &&
      latest + longest + Math.max(longest, rules.invest.recoveryDays) <= rules.cycleDays + earliest,
    'A downturn and its recovery must end before the next one can start',
  );
