import type { z } from 'zod';

import type { dilemmasSchema } from './dilemmaSchema';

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

export const lateGameDilemmas = [
  {
    id: 'delivery_live_animal',
    businessId: 'delivery',
    title: 'Parcel 4417 is purring',
    story: 'Someone posted a cat. It is fine, and it has chosen the front seat.',
    choices: [
      {
        kind: 'sure',
        id: 'drive_home',
        label: 'Drive it home yourself',
        ending: { story: 'The photo goes everywhere, seatbelt and all.', effect: both(-30, 30, 4) },
      },
      {
        kind: 'sure',
        id: 'mascot',
        label: 'Ask to keep it as a mascot',
        ending: { story: 'The owner says no but sends a big order.', effect: cash(60) },
      },
    ],
  },
  {
    id: 'delivery_snow_day',
    businessId: 'delivery',
    title: 'Snow is coming',
    story: 'Your rivals are parking their vans. The roads will be empty, or closed.',
    choices: [
      {
        kind: 'gamble',
        id: 'drive',
        label: 'Fit chains and keep going',
        chancePercent: 60,
        won: { story: 'You are the only van on the road.', effect: profit(65, 3) },
        lost: { story: 'So is the snowplough, sideways.', effect: cash(-90) },
      },
      {
        kind: 'sure',
        id: 'local',
        label: 'Deliver nearby on foot',
        ending: { story: 'Slow, cheerful and well tipped.', effect: cash(50) },
      },
    ],
  },
  {
    id: 'gym_chain_marathon',
    businessId: 'gym_chain',
    title: 'The marathon needs a home',
    story: 'Organisers want your gyms for bag storage and sore legs all week.',
    choices: [
      {
        kind: 'sure',
        id: 'host',
        label: 'Host the runners',
        ending: { story: 'Members complain, then half of them sign up.', effect: both(90, -15, 2) },
      },
      {
        kind: 'sure',
        id: 'training',
        label: 'Sell a training plan',
        ending: { story: 'It turns out everyone wants to run a bit.', effect: both(-50, 35, 4) },
      },
    ],
  },
  {
    id: 'gym_chain_celebrity',
    businessId: 'gym_chain',
    title: 'A film star wants in at 5am',
    story: 'They need an empty gym to train for a role, and nobody may know.',
    choices: [
      {
        kind: 'sure',
        id: 'keep_quiet',
        label: 'Keep the secret',
        ending: { story: 'They pay well and wipe down the bench.', effect: cash(70) },
      },
      {
        kind: 'gamble',
        id: 'hint',
        label: 'Drop a small hint',
        chancePercent: 50,
        won: { story: 'Everyone wants the 6am slot now.', effect: profit(65, 4) },
        lost: { story: 'Their agent is very disappointed in you.', effect: profit(-25, 3) },
      },
    ],
  },
  {
    id: 'hotel_group_film_crew',
    businessId: 'hotel_group',
    title: 'A film crew wants a whole floor',
    story: 'Five nights of night shoots, fake rain and a very small dog.',
    choices: [
      {
        kind: 'sure',
        id: 'let_them',
        label: 'Hand over the floor',
        ending: { story: 'Guests lose sleep and gain an anecdote.', effect: both(140, -20, 3) },
      },
      {
        kind: 'gamble',
        id: 'cameo',
        label: 'Trade the floor for a scene',
        chancePercent: 55,
        won: { story: 'Your lobby steals the trailer.', effect: profit(55, 4) },
        lost: { story: 'The scene is cut. The dog is not.', effect: profit(-15, 3) },
      },
    ],
  },
  {
    id: 'hotel_group_conference',
    businessId: 'hotel_group',
    title: 'Two conferences, one ballroom',
    story: 'Magicians and accountants have booked the same evening.',
    choices: [
      {
        kind: 'gamble',
        id: 'merge',
        label: 'Put them together',
        chancePercent: 60,
        won: { story: 'Both sides call it the best one yet.', effect: both(80, 30, 3) },
        lost: { story: 'Several expense reports vanish.', effect: cash(-90) },
      },
      {
        kind: 'sure',
        id: 'upgrade',
        label: 'Upgrade the accountants',
        ending: { story: 'They note the cost and come back every year.', effect: both(-50, 30, 4) },
      },
    ],
  },
  {
    id: 'manufacturer_big_order',
    businessId: 'manufacturer',
    title: 'One order, ten thousand hinges',
    story: 'A shipyard needs them this week and will pay for the hurry.',
    choices: [
      {
        kind: 'gamble',
        id: 'rush',
        label: 'Promise this week',
        chancePercent: 65,
        won: { story: 'The last crate leaves on the last truck.', effect: cash(180) },
        lost: { story: 'Nine thousand hinges and one apology.', effect: cash(-100) },
      },
      {
        kind: 'sure',
        id: 'steady',
        label: 'Offer next week instead',
        ending: { story: 'They take it and add door handles.', effect: profit(20, 3) },
      },
    ],
  },
  {
    id: 'manufacturer_robot',
    businessId: 'manufacturer',
    title: 'The robot arm on loan',
    story: 'A university wants to test a robot on your line and learn from your crew.',
    choices: [
      {
        kind: 'sure',
        id: 'teach',
        label: 'Let the crew train it',
        ending: { story: 'It is slow for a day, then it is not.', effect: both(-70, 45, 4) },
      },
      {
        kind: 'sure',
        id: 'charge',
        label: 'Charge for the floor space',
        ending: { story: 'It waves at everyone and pays on time.', effect: cash(70) },
      },
    ],
  },
  {
    id: 'airline_orchestra',
    businessId: 'airline',
    title: 'An orchestra with a double bass',
    story: 'Eighty musicians need to fly tomorrow, and so do their instruments.',
    choices: [
      {
        kind: 'sure',
        id: 'seat_for_bass',
        label: 'Sell the bass its own seat',
        ending: { story: 'It gets the window and a boarding pass.', effect: cash(70) },
      },
      {
        kind: 'sure',
        id: 'concert',
        label: 'Trade seats for a concert on board',
        ending: { story: 'Row 14 cries. Bookings jump.', effect: both(-60, 40, 4) },
      },
    ],
  },
  {
    id: 'airline_new_airport',
    businessId: 'airline',
    title: 'A very small airport opens',
    story: 'One runway, one café and no other airline yet.',
    choices: [
      {
        kind: 'gamble',
        id: 'first',
        label: 'Be the first to land',
        chancePercent: 55,
        won: { story: 'Hikers find it, then everyone does.', effect: profit(60, 4) },
        lost: { story: 'The café is lovely. The planes are empty.', effect: profit(-25, 3) },
      },
      {
        kind: 'sure',
        id: 'consult',
        label: 'Advise it for a fee',
        ending: { story: 'You suggest a second café.', effect: cash(60) },
      },
    ],
  },
  {
    id: 'space_launch_telescope',
    businessId: 'space_launch',
    title: 'A telescope needs a lift',
    story: 'Astronomers have a small budget, a big mirror and a narrow window.',
    choices: [
      {
        kind: 'gamble',
        id: 'squeeze',
        label: 'Squeeze it into this launch',
        chancePercent: 65,
        won: {
          story: 'First light is beautiful, and it has your name on it.',
          effect: profit(50, 4),
        },
        lost: { story: 'The countdown stops at four. Twice.', effect: cash(-90) },
      },
      {
        kind: 'sure',
        id: 'later',
        label: 'Book it for a quieter day',
        ending: { story: 'They pay a deposit and send you photos.', effect: cash(60) },
      },
    ],
  },
  {
    id: 'space_launch_documentary',
    businessId: 'space_launch',
    title: 'Cameras in mission control',
    story: 'A documentary team wants to film everything, even the arguments about lunch.',
    choices: [
      {
        kind: 'sure',
        id: 'open_doors',
        label: 'Open every door',
        ending: { story: 'Viewers love the arguments most.', effect: both(-50, 35, 4) },
      },
      {
        kind: 'sure',
        id: 'sell_rights',
        label: 'Sell them the launch footage',
        ending: { story: 'They buy every angle of the smoke.', effect: cash(80) },
      },
    ],
  },
] satisfies z.input<typeof dilemmasSchema>['list'];
