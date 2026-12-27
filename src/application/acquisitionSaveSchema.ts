import { z } from 'zod';

import { parseMoneyCents } from '@/domain/money';

const count = z.number().int().nonnegative();

export const savedAcquisitions = z.array(
  z.object({
    mogulId: z.string().min(1),
    priceCents: z.string().regex(/^\d+$/).transform(parseMoneyCents),
    boughtDay: count,
    remainder: count,
  }),
);
