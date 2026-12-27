import { SPECIALTY_STAGE, stageName } from '@/application/stageNames';

import type { HelpWriter } from './helpTopic';

const SPECIALTIES: Readonly<Record<string, string>> = {
  vending: 'place machines where people like what is inside, and keep them stocked.',
  car_wash: 'watch the weather, choose your packages and sell memberships for the rainy days.',
  delivery: 'take contracts you can keep. Late parcels cost money and stars.',
  food_cart: 'park where the crowd is and choose what is on the menu.',
  coffee_kiosk: 'plan for the morning rush and pick the beans.',
  laundromat: 'choose how many jumbo machines to run and how many service washes to take.',
  bakery: 'bake enough but not too much, and answer wholesale orders.',
  gym_chain: 'pick the membership on sale and run classes so members stay.',
  hotel_group: 'set a rate for each season and collect stars.',
  manufacturer: 'choose the product on the lines and accept bulk orders you can fill.',
  airline: 'fly the network that suits the price of fuel.',
  space_launch: 'pick a launch pace for the weather and carry payloads for clients.',
};

export const specialties: HelpWriter = ({ businesses }) => ({
  id: 'specialties',
  title: 'What makes each business different',
  summary: `Each one has its own game from ${stageName(SPECIALTY_STAGE)}`,
  points: businesses.flatMap(({ id, name }) => {
    const specialty = SPECIALTIES[id];
    return specialty === undefined ? [] : [`${name}: ${specialty}`];
  }),
});
