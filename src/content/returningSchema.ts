import { z } from 'zod';

import { moneyCents } from '@/domain/money';

import { briefingSchema, NO_BRIEFING_CONTENT } from './briefingSchema';

const positiveInt = z.number().int().positive();
const money = z.bigint().positive().transform(moneyCents);

export const comebackSchema = z.object({
  tiers: z.array(z.object({ awayDays: positiveInt, cashBps: positiveInt, minCashCents: money })),
  boostPercent: positiveInt,
  boostMs: positiveInt,
});

const NO_COMEBACK_CONTENT = { tiers: [], boostPercent: 1, boostMs: 1 };

export const loginCalendarSchema = z.object({
  days: z.array(
    z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('cash'), bps: positiveInt }),
      z.object({ kind: z.literal('piece'), pieceId: z.string().min(1) }),
    ]),
  ),
  minCashCents: money,
  heldPieceBps: positiveInt,
});

const NO_CALENDAR_CONTENT = { days: [], minCashCents: moneyCents(1), heldPieceBps: 1 };

export const returningContent = {
  briefing: briefingSchema.default(NO_BRIEFING_CONTENT),
  comeback: comebackSchema.default(NO_COMEBACK_CONTENT),
  loginCalendar: loginCalendarSchema.default(NO_CALENDAR_CONTENT),
};
