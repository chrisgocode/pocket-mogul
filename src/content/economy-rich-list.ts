import type { z } from 'zod';

import { dollars } from '@/domain/money';

import type { mogulSchema } from './richListSchema';

type Pace = readonly [growthBps: number, setbackPercent: number, setbackBps: number];
type Named = readonly [id: string, name: string, sector: string, company: string];

const mogul = (
  [id, name, sector, company]: Named,
  fortune: string,
  [growthBps, setbackPercent, setbackBps]: Pace,
): z.input<typeof mogulSchema> => ({
  id: `mogul_${id}`,
  name,
  sector,
  company,
  startCents: dollars(fortune),
  growthBps,
  setbackPercent,
  setbackBps,
});

export const moguls: z.input<typeof mogulSchema>[] = [
  mogul(
    ['tusk', 'Elon Tusk', 'Rockets and electric cars', 'Tusk Orbital'],
    '5,000,000,000',
    [40, 3, 500],
  ),
  mogul(
    ['bezillion', 'Jeff Bezillion', 'Online retail', 'Bezillion Bazaar'],
    '2,600,000,000',
    [30, 2, 400],
  ),
  mogul(['webpage', 'Larry Webpage', 'Web search', 'Find It First'], '1,400,000,000', [35, 4, 450]),
  mogul(['grin', 'Sergey Grin', 'Web search', 'Grin & Find It'], '750,000,000', [45, 5, 600]),
  mogul(
    ['zuckerbucks', 'Mark Zuckerbucks', 'Social media', 'Oversharing Inc.'],
    '400,000,000',
    [30, 3, 400],
  ),
  mogul(['dill', 'Michael Dill', 'Computers', 'Pickle PCs'], '200,000,000', [30, 3, 400]),
  mogul(
    ['banquet', 'Warren Banquet', 'Investing', 'Banquet Holdings'],
    '100,000,000',
    [25, 2, 300],
  ),
  mogul(
    ['sellison', 'Larry Sellison', 'Databases', 'Tidy Tables Data'],
    '48,000,000',
    [30, 3, 350],
  ),
  mogul(['balmy', 'Steve Balmy', 'Software', 'Balmy Software'], '22,000,000', [35, 4, 500]),
  mogul(
    ['fortega', 'Amancio Fortega', 'Fast fashion', 'Fortnight Fashion'],
    '10,000,000',
    [30, 3, 400],
  ),
  mogul(['wallet_rob', 'Rob Wallet', 'Superstores', 'Trolley Town'], '4,500,000', [25, 3, 350]),
  mogul(['wallet_jim', 'Jim Wallet', 'Superstores', 'Basket Barn'], '2,000,000', [20, 2, 300]),
  mogul(['twang', 'Jensen Twang', 'Computer chips', 'Twang Silicon'], '900,000', [30, 4, 450]),
  mogul(
    ['wallet_alice', 'Alice Wallet', 'Superstores', 'Checkout Corner'],
    '400,000',
    [35, 4, 500],
  ),
  mogul(['slender', 'Carlos Slender', 'Telecoms', 'Slender Telecom'], '180,000', [25, 3, 350]),
  mogul(['fences', 'Bill Fences', 'Software', 'Picket Software'], '75,000', [30, 3, 400]),
  mogul(
    ['arnaughty', 'Bernard Arnaughty', 'Luxury goods', 'Maison Arnaughty'],
    '30,000',
    [20, 2, 300],
  ),
  mogul(['zap', 'Chainpeng Zap', 'Crypto exchange', 'Zap Coin Counter'], '12,000', [90, 6, 1200]),
  mogul(
    ['bettencurl', 'Francoise Bettencurl', 'Cosmetics', 'Curl & Dab Cosmetics'],
    '5,000',
    [20, 2, 300],
  ),
  mogul(
    ['peterfee', 'Thomas Peterfee', 'Discount brokerage', 'Peterfee Brokerage'],
    '2,000',
    [15, 2, 250],
  ),
];
