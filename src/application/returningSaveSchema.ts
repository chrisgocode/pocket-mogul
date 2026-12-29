import { z } from 'zod';

import { REMINDER_ASKS } from '@/domain/reminders';
import { SWITCH_VALUES } from '@/domain/settings';

const wholeNumber = z.number().int().nonnegative();
const reminderSwitch = z.enum(SWITCH_VALUES);

export const savedComeback = z.object({
  gift: z.discriminatedUnion('status', [
    z.object({ status: z.literal('none') }),
    z.object({ status: z.literal('waiting'), awayMs: wholeNumber }),
  ]),
  boost: z.discriminatedUnion('status', [
    z.object({ status: z.literal('none') }),
    z.object({ status: z.literal('active'), percent: wholeNumber, endsAtMs: wholeNumber }),
  ]),
});

export const savedLoginCalendar = z.object({ claims: wholeNumber, lastClaimDayKey: z.string() });

export const savedReminders = z.object({
  ask: z.enum(REMINDER_ASKS),
  switches: z.object({
    earnings: reminderSwitch,
    lots: reminderSwitch,
    calendar: reminderSwitch,
    comeback: reminderSwitch,
  }),
  plannedWallMs: z.array(z.number().int()),
});
