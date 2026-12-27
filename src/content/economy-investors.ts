import type { z } from 'zod';

import type { investorsSchema } from './investorSchema';

export const investors = {
  buyBackPercent: 110,
  list: [
    {
      id: 'investor_pennyworth',
      name: 'Dottie Pennyworth',
      about: 'Retired bus driver with excellent instincts',
      sharePercent: 10,
      pricePercent: 110,
    },
    {
      id: 'investor_quickwater',
      name: 'Marisol Quickwater',
      about: 'Backs anything within cycling distance',
      sharePercent: 15,
      pricePercent: 115,
    },
    {
      id: 'investor_thistledown',
      name: 'Barnaby Thistledown',
      about: 'Inherited a hat factory and got bored',
      sharePercent: 20,
      pricePercent: 120,
    },
    {
      id: 'investor_oakhurst',
      name: 'Professor Oakhurst',
      about: 'Wrote the book on patience, then ran out of it',
      sharePercent: 20,
      pricePercent: 125,
    },
    {
      id: 'investor_fenwick',
      name: 'The Fenwick Twins',
      about: 'Agree on nothing except a good deal',
      sharePercent: 25,
      pricePercent: 130,
    },
    {
      id: 'investor_lindqvist',
      name: 'Captain Lindqvist',
      about: 'Sold a ferry and kept the whistle',
      sharePercent: 30,
      pricePercent: 140,
    },
  ],
} satisfies z.input<typeof investorsSchema>;
