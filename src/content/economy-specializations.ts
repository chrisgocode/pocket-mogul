import type { z } from 'zod';

import type { specializationSchema } from './specializationSchema';

export const specializations = {
  fromStage: 3,
  changeCostDays: 6,
  minCostPercent: 5,
  paths: {
    steady: { normalPercent: 5, slumpPercent: -15 },
    boom_and_bust: { normalPercent: 8, slumpPercent: -50 },
    recession_proof: { normalPercent: 2, slumpPercent: 25 },
  },
} satisfies z.input<typeof specializationSchema>;
