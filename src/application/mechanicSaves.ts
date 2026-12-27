import { NO_CAR_WASH, type CarWashOperation } from '@/domain/business/carWashState';
import { NO_DELIVERY, type DeliveryOperation } from '@/domain/business/deliveryState';
import { NO_TAKEOVERS, type Takeovers } from '@/domain/business/takeoverState';
import type { Specialization } from '@/domain/business/specializationRules';
import { NO_VENDING, type VendingOperation } from '@/domain/business/vendingRules';
import { NO_BAKERY, type BakeryOperation } from '@/domain/business/bakeryRules';
import { NO_COFFEE_KIOSK, type CoffeeKioskOperation } from '@/domain/business/coffeeKioskRules';
import { NO_AFTERMATH, type Aftermath } from '@/domain/business/dilemmaRules';
import { NO_INVESTOR, type InvestorStake } from '@/domain/business/investorRules';
import { NO_FACTORY, type FactoryOperation } from '@/domain/business/factoryRules';
import { NO_FOOD_CART, type FoodCartOperation } from '@/domain/business/foodCartState';
import { NO_GYM, type GymOperation } from '@/domain/business/gymRules';
import { NO_HOTEL, type HotelOperation } from '@/domain/business/hotelRules';
import { NO_LAUNDROMAT, type LaundromatOperation } from '@/domain/business/laundromatRules';
import { NO_AIRLINE, type AirlineOperation } from '@/domain/business/airlineRules';
import { NO_SPACE, type SpaceOperation } from '@/domain/business/spaceRules';
import { NO_SYNERGIES } from '@/domain/business/synergyRules';
import { NORMAL_CLIMATE_BPS, type OwnedBusiness, type RushDay } from '@/domain/business/owned';
import { NO_RUSH_DAY } from '@/domain/business/rushDay';

type ByBusiness<Value> = Readonly<Record<string, Value>>;

export type SavedMechanics = {
  readonly vending: ByBusiness<VendingOperation>;
  readonly carWash: ByBusiness<CarWashOperation>;
  readonly delivery: ByBusiness<DeliveryOperation>;
  readonly foodCart: ByBusiness<FoodCartOperation>;
  readonly coffeeKiosk: ByBusiness<CoffeeKioskOperation>;
  readonly laundromat: ByBusiness<LaundromatOperation>;
  readonly bakery: ByBusiness<BakeryOperation>;
  readonly gym: ByBusiness<GymOperation>;
  readonly hotel: ByBusiness<HotelOperation>;
  readonly factory: ByBusiness<FactoryOperation>;
  readonly airline: ByBusiness<AirlineOperation>;
  readonly space: ByBusiness<SpaceOperation>;
  readonly synergies: ByBusiness<readonly string[]>;
  readonly rushDay: ByBusiness<RushDay>;
  readonly aftermath: ByBusiness<Aftermath>;
  readonly climateBps: ByBusiness<number>;
  readonly specialization: ByBusiness<Specialization>;
  readonly investor: ByBusiness<InvestorStake>;
  readonly takeovers: ByBusiness<Takeovers>;
};

export type MechanicField = keyof SavedMechanics;

const byBusiness = <Value>(
  businesses: readonly OwnedBusiness[],
  pick: (business: OwnedBusiness) => Value,
) => Object.fromEntries(businesses.map((business) => [business.definitionId, pick(business)]));

export function savedMechanics(businesses: readonly OwnedBusiness[]): SavedMechanics {
  return {
    vending: byBusiness(businesses, (business) => business.vending),
    carWash: byBusiness(businesses, (business) => business.carWash),
    delivery: byBusiness(businesses, (business) => business.delivery),
    foodCart: byBusiness(businesses, (business) => business.foodCart),
    coffeeKiosk: byBusiness(businesses, (business) => business.coffeeKiosk),
    laundromat: byBusiness(businesses, (business) => business.laundromat),
    bakery: byBusiness(businesses, (business) => business.bakery),
    gym: byBusiness(businesses, (business) => business.gym),
    hotel: byBusiness(businesses, (business) => business.hotel),
    factory: byBusiness(businesses, (business) => business.factory),
    airline: byBusiness(businesses, (business) => business.airline),
    space: byBusiness(businesses, (business) => business.space),
    synergies: byBusiness(businesses, (business) => business.synergies),
    rushDay: byBusiness(businesses, (business) => business.rushDay),
    aftermath: byBusiness(businesses, (business) => business.aftermath),
    climateBps: byBusiness(businesses, (business) => business.climateBps),
    specialization: byBusiness(businesses, (business) => business.specialization),
    investor: byBusiness(businesses, (business) => business.investor),
    takeovers: byBusiness(businesses, (business) => business.takeovers),
  };
}

export function loadedMechanicFields(
  businessId: string,
  document: SavedMechanics,
): Pick<OwnedBusiness, MechanicField> {
  const saved = <Value>(record: ByBusiness<Value>, inactive: Value): Value =>
    record[businessId] ?? inactive;
  return {
    vending: saved(document.vending, NO_VENDING),
    carWash: saved(document.carWash, NO_CAR_WASH),
    delivery: saved(document.delivery, NO_DELIVERY),
    foodCart: saved(document.foodCart, NO_FOOD_CART),
    coffeeKiosk: saved(document.coffeeKiosk, NO_COFFEE_KIOSK),
    laundromat: saved(document.laundromat, NO_LAUNDROMAT),
    bakery: saved(document.bakery, NO_BAKERY),
    gym: saved(document.gym, NO_GYM),
    hotel: saved(document.hotel, NO_HOTEL),
    factory: saved(document.factory, NO_FACTORY),
    airline: saved(document.airline, NO_AIRLINE),
    space: saved(document.space, NO_SPACE),
    synergies: saved(document.synergies, NO_SYNERGIES),
    rushDay: saved(document.rushDay, NO_RUSH_DAY),
    aftermath: saved(document.aftermath, NO_AFTERMATH),
    climateBps: saved(document.climateBps, NORMAL_CLIMATE_BPS),
    specialization: saved(document.specialization, 'none'),
    investor: saved(document.investor, NO_INVESTOR),
    takeovers: saved(document.takeovers, NO_TAKEOVERS),
  };
}

export function withoutMechanicFields<Holder extends Record<MechanicField, unknown>>(
  holder: Holder,
): Omit<Holder, MechanicField> {
  const {
    vending: _vending,
    carWash: _carWash,
    delivery: _delivery,
    foodCart: _foodCart,
    coffeeKiosk: _coffeeKiosk,
    laundromat: _laundromat,
    bakery: _bakery,
    gym: _gym,
    hotel: _hotel,
    factory: _factory,
    airline: _airline,
    space: _space,
    synergies: _synergies,
    rushDay: _rushDay,
    aftermath: _aftermath,
    climateBps: _climateBps,
    specialization: _specialization,
    investor: _investor,
    takeovers: _takeovers,
    ...rest
  } = holder;
  return rest;
}
