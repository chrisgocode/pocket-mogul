import type { z } from 'zod';

import type { boardSeatsSchema } from './boardSeatSchema';

export const boardSeats = {
  seats: [
    { percent: 10, title: 'Board member', salaryBps: 20 },
    { percent: 50, title: 'Chair', salaryBps: 130 },
    { percent: 75, title: 'President', salaryBps: 225 },
  ],
  sharesByStock: {
    prism: 400_000,
    kilobyte: 500_000,
    parcelvine: 400_000,
    cart: 500_000,
    volt: 600_000,
    loop: 500_000,
    brick: 800_000,
    vault: 800_000,
    sun: 400_000,
    barrel: 500_000,
    beanstreet: 300_000,
    bunvoyage: 300_000,
    summit: 2_000_000,
    atlas: 1_500_000,
    ironclad: 1_500_000,
    willowbrook: 1_250_000,
    clearwave: 1_500_000,
    evergreen: 1_200_000,
    fizzwater: 1_000_000,
    glowbug: 1_000_000,
    moonshot: 1_000_000,
    couchpotato: 1_000_000,
    rocketrex: 1_000_000,
    zapcar: 1_000_000,
  },
} satisfies z.input<typeof boardSeatsSchema>;
