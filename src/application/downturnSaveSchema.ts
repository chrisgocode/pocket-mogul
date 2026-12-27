import { z } from 'zod';

import { DOWNTURN_ANSWERS } from '@/domain/downturnRules';
import { parseMoneyCents } from '@/domain/money';

const day = z.number().int().nonnegative();
const cents = z.string().regex(/^\d+$/).transform(parseMoneyCents);

export const savedDownturn = z.discriminatedUnion('status', [
  z.object({ status: z.literal('calm'), endedDay: day.nullable() }),
  z.object({
    status: z.literal('slump'),
    startDay: day,
    endsDay: day,
    investCents: cents,
    answer: z.enum(['none', ...DOWNTURN_ANSWERS]),
    recoveryDays: day,
  }),
  z.object({
    status: z.literal('recovery'),
    answer: z.enum(['cut_costs', 'invest']),
    endsDay: day,
  }),
]);
