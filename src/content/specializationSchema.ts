import { z } from 'zod';

const MOST_CHANGE_PERCENT = 60;
const WHOLE_PERCENT = 100;

const percent = z.number().int().min(-MOST_CHANGE_PERCENT).max(MOST_CHANGE_PERCENT);
const effect = z.object({ normalPercent: percent, slumpPercent: percent });

export const specializationSchema = z.object({
  fromStage: z.number().int().positive(),
  changeCostDays: z.number().int().positive(),
  minCostPercent: z.number().int().positive().max(WHOLE_PERCENT),
  paths: z.object({ steady: effect, boom_and_bust: effect, recession_proof: effect }),
});
