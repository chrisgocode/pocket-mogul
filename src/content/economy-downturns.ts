import type { z } from 'zod';

import type { downturnSchema } from './downturnSchema';

export const downturns = {
  cycleDays: 216,
  startDays: [48, 180],
  lengthDays: [12, 18],
  slumpPercent: -25,
  cutCosts: { slumpPercent: -10, recoveryPercent: -5 },
  invest: { costDays: 2, recoveryPercent: 25, recoveryDays: 18 },
  headlines: [
    {
      title: 'Wallets snap shut',
      story: 'Everyone in town has decided to finish what is in the freezer first.',
    },
    {
      title: 'The big belt-tightening',
      story: 'Shoppers are counting coins, and the belt shop is the only one with a queue.',
    },
    {
      title: 'A very long Monday',
      story: 'Customers say they will be back when things pick up. Nobody says when.',
    },
    {
      title: 'Coupons at dawn',
      story: 'Nobody pays full price this week, and the line starts before the doors open.',
    },
    {
      title: 'The quiet tills',
      story: 'The bells on the shop doors have not rung in a while. Someone checked the batteries.',
    },
  ],
} satisfies z.input<typeof downturnSchema>;
