import { z } from 'zod';

import { parsePriceMicros } from '@/domain/money';
import { ALERT_DIRECTIONS, ALERT_NOTIFICATIONS } from '@/domain/priceAlertRules';

const alert = z.object({
  assetId: z.string().min(1),
  direction: z.enum(ALERT_DIRECTIONS),
  price: z.string().regex(/^\d+$/).transform(parsePriceMicros),
});

export const savedPriceAlerts = z.object({
  waiting: z.array(alert),
  reached: z.array(
    alert.extend({ tick: z.number().int().nonnegative(), standing: z.enum(['new', 'seen']) }),
  ),
  notifications: z.enum(ALERT_NOTIFICATIONS),
});

export const NO_SAVED_ALERTS: z.output<typeof savedPriceAlerts> = {
  waiting: [],
  reached: [],
  notifications: 'off',
};
