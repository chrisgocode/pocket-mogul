import type { z } from 'zod';

import { dollars } from '@/domain/money';

import type { comebackSchema, loginCalendarSchema } from './returningSchema';

export const comeback: z.input<typeof comebackSchema> = {
  tiers: [
    { awayDays: 3, cashBps: 1000, minCashCents: dollars('50') },
    { awayDays: 7, cashBps: 2000, minCashCents: dollars('100') },
    { awayDays: 14, cashBps: 3500, minCashCents: dollars('250') },
    { awayDays: 30, cashBps: 5000, minCashCents: dollars('500') },
  ],
  boostPercent: 50,
  boostMs: 172_800_000,
};

type CalendarInput = z.input<typeof loginCalendarSchema>;

const cashThenPiece = (weekBps: readonly number[], pieceId: string): CalendarInput['days'] => [
  ...weekBps.map((bps) => ({ kind: 'cash' as const, bps })),
  { kind: 'piece', pieceId },
];

export const loginCalendar: CalendarInput = {
  minCashCents: dollars('25'),
  heldPieceBps: 1000,
  days: [
    ...cashThenPiece([100, 150, 200, 250, 300], 'engraved_desk_nameplate'),
    ...cashThenPiece([150, 200, 250, 300, 350], 'walnut_abacus'),
    ...cashThenPiece([200, 250, 300, 350, 400], 'brass_desk_globe'),
    ...cashThenPiece([250, 300, 350, 400, 450], 'framed_first_dollar'),
    ...cashThenPiece([300, 350, 400, 450, 500], 'corner_office_chair'),
  ],
};
