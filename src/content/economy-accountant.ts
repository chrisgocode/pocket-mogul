import type { z } from 'zod';

import { dollars } from '@/domain/money';

import type { accountantSchema } from './accountantSchema';

export const accountant = {
  name: 'Penny Ledgerwell',
  feeBps: 500,
  minFeeCents: dollars('250'),
} satisfies z.input<typeof accountantSchema>;
