import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'IDs are lowercase snake_case');
const MOST_TREASURY_PERCENT = 500;
const MOST_PROFIT_PERCENT = 90;
const MOST_DAYS = 6;
const MOST_CHOICES = 3;

const effectSchema = z.object({
  treasuryDayPercent: z.number().int().min(-MOST_TREASURY_PERCENT).max(MOST_TREASURY_PERCENT),
  profitPercent: z.number().int().min(-MOST_PROFIT_PERCENT).max(MOST_PROFIT_PERCENT),
  days: z.number().int().nonnegative().max(MOST_DAYS),
});

const endingSchema = z.object({ story: z.string().min(1), effect: effectSchema });

const choiceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('sure'), id, label: z.string().min(1), ending: endingSchema }),
  z.object({
    kind: z.literal('gamble'),
    id,
    label: z.string().min(1),
    chancePercent: z.number().int().min(1).max(99),
    won: endingSchema,
    lost: endingSchema,
  }),
]);

const dilemmaSchema = z.object({
  id,
  businessId: id,
  title: z.string().min(1),
  story: z.string().min(1),
  choices: z.array(choiceSchema).min(2).max(MOST_CHOICES),
});

export const dilemmasSchema = z.object({
  periodDays: z.number().int().positive(),
  list: z.array(dilemmaSchema),
});

export const NO_DILEMMA_CONTENT = { periodDays: 1, list: [] };
