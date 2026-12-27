import { z } from 'zod';

import { parseMoneyCents } from '@/domain/money';

const cents = z.string().regex(/^\d+$/).transform(parseMoneyCents);
const WHOLE_PERCENT = 100;

export const savedInvestor = z.discriminatedUnion('status', [
  z.object({ status: z.literal('none') }),
  z.object({ status: z.literal('left') }),
  z.object({
    status: z.literal('partner'),
    investorId: z.string().min(1),
    sharePercent: z.number().int().positive().max(WHOLE_PERCENT),
    investedCents: cents,
    receivedCents: cents,
    shareRemainder: z.number().int().nonnegative(),
  }),
]);
