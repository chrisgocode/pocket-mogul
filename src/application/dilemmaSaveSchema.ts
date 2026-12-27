import { z } from 'zod';

import { parseMoneyCents } from '@/domain/money';

const count = z.number().int().nonnegative();
const signedCents = z
  .string()
  .regex(/^-?\d+$/)
  .transform(parseMoneyCents);

export const savedDilemmaAnswer = z.discriminatedUnion('status', [
  z.object({ status: z.literal('none') }),
  z.object({
    status: z.literal('answered'),
    period: count,
    dilemmaId: z.string().min(1),
    choiceId: z.string().min(1),
    outcome: z.enum(['passed', 'sure', 'won', 'lost']),
    treasuryChangeCents: signedCents,
  }),
]);

export const savedAftermath = z.discriminatedUnion('status', [
  z.object({ status: z.literal('none') }),
  z.object({
    status: z.literal('active'),
    dilemmaId: z.string().min(1),
    endsDay: count,
    profitBps: count,
  }),
]);
