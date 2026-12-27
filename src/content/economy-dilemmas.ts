import type { z } from 'zod';

import type { dilemmasSchema } from './dilemmaSchema';
import { lateGameDilemmas } from './economy-dilemmas-late';

const cash = (treasuryDayPercent: number) => ({ treasuryDayPercent, profitPercent: 0, days: 0 });
const profit = (profitPercent: number, days: number) => ({
  treasuryDayPercent: 0,
  profitPercent,
  days,
});
const both = (treasuryDayPercent: number, profitPercent: number, days: number) => ({
  treasuryDayPercent,
  profitPercent,
  days,
});

export const businessDilemmas = {
  periodDays: 6,
  list: [
    {
      id: 'vending_school_visit',
      businessId: 'vending',
      title: 'The school wants healthier snacks',
      story:
        'The school next to your best machine asks you to swap the sweets for fruit and nuts for a while.',
      choices: [
        {
          kind: 'sure',
          id: 'swap',
          label: 'Stock the fruit',
          ending: {
            story: 'Parents spread the word about your machines.',
            effect: both(-40, 30, 4),
          },
        },
        {
          kind: 'sure',
          id: 'sponsor',
          label: 'Let the school pay for it',
          ending: { story: 'The school covers the switch and a small fee.', effect: cash(50) },
        },
      ],
    },
    {
      id: 'vending_mystery_can',
      businessId: 'vending',
      title: 'A crate of unlabelled cans',
      story:
        'A supplier sent soda with no labels and does not want it back. It could be a joke or a hit.',
      choices: [
        {
          kind: 'gamble',
          id: 'mystery',
          label: 'Sell it as Mystery Soda',
          chancePercent: 60,
          won: { story: 'People queue for a can they cannot name.', effect: profit(50, 3) },
          lost: { story: 'It was tonic water. All of it.', effect: profit(-20, 2) },
        },
        {
          kind: 'sure',
          id: 'credit',
          label: 'Ask the supplier for credit',
          ending: { story: 'They pay up to be rid of the paperwork.', effect: cash(50) },
        },
      ],
    },
    {
      id: 'vending_night_shift',
      businessId: 'vending',
      title: 'The night shift is hungry',
      story: 'A warehouse asks you to keep a machine full through the night for a few days.',
      choices: [
        {
          kind: 'sure',
          id: 'fill',
          label: 'Refill it every night',
          ending: { story: 'The night crew clears it out by dawn.', effect: both(-50, 40, 3) },
        },
        {
          kind: 'sure',
          id: 'fee',
          label: 'Charge a flat fee instead',
          ending: { story: 'They agree and wheel in their own fridge.', effect: cash(60) },
        },
      ],
    },
    {
      id: 'food_cart_festival',
      businessId: 'food_cart',
      title: 'The street festival calls',
      story:
        'A music festival has one free pitch left. The fee is steep and the forecast is mixed.',
      choices: [
        {
          kind: 'gamble',
          id: 'pitch',
          label: 'Take the pitch',
          chancePercent: 65,
          won: { story: 'Sunshine and an endless queue.', effect: cash(180) },
          lost: { story: 'It rained on the headliner and on you.', effect: cash(-90) },
        },
        {
          kind: 'sure',
          id: 'recipe',
          label: 'Cater for the crew instead',
          ending: { story: 'Roadies eat a lot and tip well.', effect: cash(60) },
        },
      ],
    },
    {
      id: 'food_cart_critic',
      businessId: 'food_cart',
      title: 'A food critic is in line',
      story: 'You recognise the notebook. There are six people between you and a review.',
      choices: [
        {
          kind: 'sure',
          id: 'best',
          label: 'Use the good ingredients',
          ending: { story: 'Four stars, and a line about the sauce.', effect: both(-60, 45, 3) },
        },
        {
          kind: 'gamble',
          id: 'usual',
          label: 'Serve the usual',
          chancePercent: 55,
          won: { story: '"Honest food," the review says.', effect: profit(45, 3) },
          lost: { story: '"Lukewarm," the review says.', effect: profit(-20, 2) },
        },
      ],
    },
    {
      id: 'food_cart_rival_truck',
      businessId: 'food_cart',
      title: 'A food truck parks opposite',
      story: 'Its menu looks a lot like yours, and its music is louder.',
      choices: [
        {
          kind: 'sure',
          id: 'team_up',
          label: 'Offer to share the corner',
          ending: { story: 'Two queues turn out better than one.', effect: profit(20, 4) },
        },
        {
          kind: 'gamble',
          id: 'cook_off',
          label: 'Challenge it to a cook-off',
          chancePercent: 50,
          won: { story: 'The crowd picks you by a mile.', effect: profit(65, 3) },
          lost: { story: 'You shake hands and lose a lunch rush.', effect: profit(-20, 2) },
        },
      ],
    },
    {
      id: 'coffee_kiosk_latte_art',
      businessId: 'coffee_kiosk',
      title: 'Your barista went viral',
      story: 'A clip of one very detailed foam swan has two million views.',
      choices: [
        {
          kind: 'sure',
          id: 'classes',
          label: 'Run foam art classes',
          ending: { story: 'The classes sell out before lunch.', effect: cash(70) },
        },
        {
          kind: 'sure',
          id: 'extra_hands',
          label: 'Hire help for the queue',
          ending: { story: 'Everyone gets a swan, quickly.', effect: both(-50, 40, 3) },
        },
      ],
    },
    {
      id: 'coffee_kiosk_office_move',
      businessId: 'coffee_kiosk',
      title: 'The office upstairs is moving in',
      story: 'Four hundred people need coffee, and their manager wants a deal.',
      choices: [
        {
          kind: 'sure',
          id: 'discount',
          label: 'Give them a welcome discount',
          ending: { story: 'They skip the office machine from day one.', effect: profit(20, 4) },
        },
        {
          kind: 'gamble',
          id: 'full_price',
          label: 'Hold your price',
          chancePercent: 60,
          won: { story: 'They grumble and buy it anyway.', effect: profit(45, 3) },
          lost: { story: 'Someone brings in a kettle.', effect: profit(-15, 2) },
        },
      ],
    },
    {
      id: 'coffee_kiosk_rare_beans',
      businessId: 'coffee_kiosk',
      title: 'One sack of very rare beans',
      story: 'An importer offers a single sack from a farm that harvests once every few years.',
      choices: [
        {
          kind: 'gamble',
          id: 'buy',
          label: 'Buy the sack',
          chancePercent: 65,
          won: { story: 'Collectors pay silly prices for a cup.', effect: cash(170) },
          lost: { story: 'It tastes like a pencil.', effect: cash(-90) },
        },
        {
          kind: 'sure',
          id: 'broker',
          label: 'Find it another buyer',
          ending: { story: 'You take a finder’s fee and a free cup.', effect: cash(50) },
        },
      ],
    },
    {
      id: 'laundromat_lost_ring',
      businessId: 'laundromat',
      title: 'A ring in the lint trap',
      story: 'A customer lost an engagement ring, and yours is the machine it is probably in.',
      choices: [
        {
          kind: 'sure',
          id: 'search',
          label: 'Take the machine apart',
          ending: { story: 'You find it. The local news finds you.', effect: both(-40, 35, 4) },
        },
        {
          kind: 'sure',
          id: 'reward',
          label: 'Let customers hunt for it',
          ending: { story: 'It turns up, and so does a small crowd.', effect: profit(20, 3) },
        },
      ],
    },
    {
      id: 'laundromat_theatre',
      businessId: 'laundromat',
      title: 'Two hundred costumes by Friday',
      story: 'A theatre’s laundry flooded, and the show opens in a few days.',
      choices: [
        {
          kind: 'gamble',
          id: 'take_all',
          label: 'Take the whole wardrobe',
          chancePercent: 65,
          won: { story: 'Every ruffle is back in time.', effect: cash(170) },
          lost: { story: 'The king’s cape comes out pink.', effect: cash(-80) },
        },
        {
          kind: 'sure',
          id: 'take_half',
          label: 'Take what you can manage',
          ending: { story: 'You wash the chorus and skip the cape.', effect: cash(60) },
        },
      ],
    },
    {
      id: 'car_wash_convoy',
      businessId: 'car_wash',
      title: 'A wedding convoy pulls in',
      story: 'Twenty-two cars, all muddy, and the ceremony is in an hour.',
      choices: [
        {
          kind: 'gamble',
          id: 'all',
          label: 'Wash them all in time',
          chancePercent: 65,
          won: { story: 'They make it with a minute to spare.', effect: cash(160) },
          lost: { story: 'The bride arrives in a half-clean van.', effect: profit(-20, 3) },
        },
        {
          kind: 'sure',
          id: 'first_car',
          label: 'Perfect the first car',
          ending: {
            story: 'It is in every photo, with your sticker on it.',
            effect: profit(20, 3),
          },
        },
      ],
    },
    {
      id: 'car_wash_drought',
      businessId: 'car_wash',
      title: 'The city asks you to save water',
      story: 'Reservoirs are low, and the council wants car washes to help.',
      choices: [
        {
          kind: 'sure',
          id: 'recycle',
          label: 'Rent a water recycler',
          ending: { story: 'The council sends its own fleet to you.', effect: both(-70, 45, 4) },
        },
        {
          kind: 'sure',
          id: 'shorter',
          label: 'Take the grant and wash less',
          ending: { story: 'Quiet days, but paid ones.', effect: both(110, -20, 2) },
        },
      ],
    },
    {
      id: 'bakery_giant_cake',
      businessId: 'bakery',
      title: 'A cake the size of a car',
      story: 'The town wants a record-breaking birthday cake, and wants it from you.',
      choices: [
        {
          kind: 'gamble',
          id: 'record',
          label: 'Go for the record',
          chancePercent: 60,
          won: { story: 'It holds. The judges need a ladder.', effect: both(60, 40, 3) },
          lost: { story: 'The third tier had other plans.', effect: cash(-80) },
        },
        {
          kind: 'sure',
          id: 'cupcakes',
          label: 'Suggest a thousand cupcakes',
          ending: { story: 'Easier to carry and gone in minutes.', effect: cash(60) },
        },
      ],
    },
    {
      id: 'bakery_old_recipe',
      businessId: 'bakery',
      title: 'A recipe in the wall',
      story: 'Builders found a bread recipe behind the oven. It takes three days to prove.',
      choices: [
        {
          kind: 'sure',
          id: 'bake',
          label: 'Bake it slowly and properly',
          ending: { story: 'Regulars ask for it by the wrong name.', effect: both(-60, 35, 5) },
        },
        {
          kind: 'sure',
          id: 'museum',
          label: 'Lend it to the museum',
          ending: { story: 'They frame it and pay for the loan.', effect: cash(60) },
        },
      ],
    },
    ...lateGameDilemmas,
  ],
} satisfies z.input<typeof dilemmasSchema>;
