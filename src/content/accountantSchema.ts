import { z } from 'zod';

import { moneyCents } from '@/domain/money';

const MOST_FEE_BPS = 2500;

export const accountantSchema = z.object({
  name: z.string().min(1),
  feeBps: z.number().int().positive().max(MOST_FEE_BPS),
  minFeeCents: z.bigint().positive().transform(moneyCents),
});
