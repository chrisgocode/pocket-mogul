import { z } from 'zod';

import { NO_OFFER_PROGRESS } from '@/domain/offers';

export const savedOffers = z
  .object({
    longAbsence: z.enum(['none', 'reached']),
    answered: z.array(z.string().min(1)),
    quietUntilMs: z.number().int().nonnegative(),
  })
  .default({ ...NO_OFFER_PROGRESS, answered: [] });
