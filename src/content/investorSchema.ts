import { z } from 'zod';

const MOST_SHARE_PERCENT = 40;
const MOST_PRICE_PERCENT = 200;
const WHOLE_PERCENT = 100;

const investorSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9_]*$/, 'IDs are lowercase snake_case'),
  name: z.string().min(1),
  about: z.string().min(1),
  sharePercent: z.number().int().positive().max(MOST_SHARE_PERCENT),
  pricePercent: z.number().int().min(WHOLE_PERCENT).max(MOST_PRICE_PERCENT),
});

export const investorsSchema = z.object({
  buyBackPercent: z.number().int().min(WHOLE_PERCENT),
  list: z.array(investorSchema),
});

export const NO_INVESTOR_CONTENT = { buyBackPercent: 100, list: [] };
