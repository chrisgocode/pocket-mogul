import { z } from 'zod';

import { NO_ACCOUNTANT } from '@/domain/accountantRules';
import { parseMoneyCents } from '@/domain/money';

const cents = z.string().regex(/^\d+$/).transform(parseMoneyCents);

const accountant = z.object({
  status: z.enum(['none', 'hired']),
  filings: z.array(
    z.object({
      returnId: z.number().int().positive(),
      atMs: z.number().int().nonnegative(),
      taxCents: cents,
      feeCents: cents,
    }),
  ),
});

export const savedAccountant = accountant.default({ ...NO_ACCOUNTANT, filings: [] });
