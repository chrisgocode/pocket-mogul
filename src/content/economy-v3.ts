import { accountant } from './economy-accountant';
import { boardSeats } from './economy-board-seats';
import { downturns } from './economy-downturns';
import { economyV2 } from './economy-v2';
import { specializations } from './economy-specializations';
import type { ContentInput } from './schema';

export const economyV3 = {
  ...economyV2,
  economyVersion: 3,
  accountant,
  boardSeats,
  downturns,
  specializations,
} satisfies ContentInput;
