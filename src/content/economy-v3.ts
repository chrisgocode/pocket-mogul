import { accountant } from './economy-accountant';
import { downturns } from './economy-downturns';
import { economyV2 } from './economy-v2';
import type { ContentInput } from './schema';

export const economyV3 = {
  ...economyV2,
  economyVersion: 3,
  accountant,
  downturns,
} satisfies ContentInput;
