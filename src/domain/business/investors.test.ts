import type { CommandResult } from '@/domain/commands';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars, moneyCents } from '@/domain/money';
import { businessRules, ownedBusiness, vendingDefinition } from '@/domain/testRules';

import { applyWithdrawFromTreasury } from './commands';
import { carryingValueCents, cashPerMinuteCents } from './core';
import { applyAcceptInvestor, applyBuyOutInvestor } from './investorCommands';
import type { InvestorRules } from './investorRules';
import { applyGoPublic } from './listingCommands';
import type { OwnedBusiness } from './owned';
import { settleBusinesses } from './treasury';

const DAY_MS = 600_000;
const definition = { ...vendingDefinition, incidents: [] };
const pricing = { definition, rules: businessRules };
const economy = { catalog: [definition], rules: businessRules };
const rules: InvestorRules = {
  buyBackPercent: 110,
  list: [
    { id: 'dottie', name: 'Dottie', about: 'Bus driver', sharePercent: 20, pricePercent: 120 },
  ],
};
const OFFER = dollars('240');

const local = (change: Partial<OwnedBusiness> = {}) =>
  ownedBusiness('vending', { stage: 2, treasuryCents: dollars('1,000'), ...change });

const owning = (business: OwnedBusiness): GameState => ({
  ...freshGameState({ saveId: 'investors', economyVersion: 2, wallMs: 0 }),
  cashCents: dollars('10,000'),
  businesses: [business],
});

const accept = (state: GameState, amountCents = OFFER) =>
  applyAcceptInvestor(state, { businessId: 'vending', amountCents, economy, rules });

const buyOut = (state: GameState, amountCents = moneyCents(26_400)) =>
  applyBuyOutInvestor(state, { businessId: 'vending', amountCents, economy, rules });

const stateAfter = (result: CommandResult) => (result.ok ? result.state : owning(local()));
const joined = (change: Partial<OwnedBusiness> = {}) => stateAfter(accept(owning(local(change))));
const firstOf = (state: GameState) => state.businesses[0]!;

describe('an investor offer (BUS24)', () => {
  it('pays ten days of the share of profit, with a premium, into the treasury', () => {
    const state = joined();
    expect(state.cashCents).toBe(dollars('10,000'));
    expect(firstOf(state)).toMatchObject({
      treasuryCents: dollars('1,240'),
      investor: { status: 'partner', investorId: 'dottie', sharePercent: 20, investedCents: OFFER },
    });
  });

  it('comes once, from Local, to an open private business', () => {
    const refused = { ok: false, error: 'NO_INVESTOR_OFFER' };
    expect(accept(owning(local({ stage: 1 })))).toEqual(refused);
    expect(accept(owning(local({ status: 'closed' })))).toEqual(refused);
    expect(accept(joined())).toEqual(refused);
    expect(accept(stateAfter(buyOut(joined())))).toEqual(refused);
    expect(accept(owning(local()), dollars('1'))).toEqual({ ok: false, error: 'STALE_QUOTE' });
  });
});

describe('sharing with an investor (BUS24)', () => {
  it('splits every payout and counts only the owner’s part', () => {
    const before = local();
    const business = firstOf(joined());
    expect(cashPerMinuteCents(before, pricing)).toBe(dollars('5'));
    expect(cashPerMinuteCents(business, pricing)).toBe(dollars('4'));
    expect(carryingValueCents(business)).toBe(dollars('1,192'));
    const settled = settleBusinesses([business], {
      fromMs: 0,
      elapsedMs: DAY_MS,
      economy,
      seed: 'investors',
    });
    expect(settled.toCashCents).toBe(dollars('40'));
    expect(settled.outsidePayouts).toEqual([]);
    expect(settled.businesses[0]).toMatchObject({ investor: { receivedCents: dollars('10') } });
  });

  it('pays the same in one stretch as minute by minute', () => {
    const start = firstOf(joined());
    const whole = settleBusinesses([start], {
      fromMs: 0,
      elapsedMs: 60_000,
      economy,
      seed: 'investors',
    });
    const steps = Array.from({ length: 60 }, (_, index) => index * 1000).reduce<{
      business: OwnedBusiness;
      cash: bigint;
    }>(
      (sum, fromMs) => {
        const step = settleBusinesses([sum.business], {
          fromMs,
          elapsedMs: 1000,
          economy,
          seed: 'investors',
        });
        return { business: step.businesses[0]!, cash: sum.cash + step.toCashCents };
      },
      { business: start, cash: 0n },
    );
    expect(steps.cash).toBe(whole.toCashCents);
    expect(steps.business).toEqual(whole.businesses[0]!);
  });

  it('gives the investor their part of a withdrawal', () => {
    const result = applyWithdrawFromTreasury(joined(), {
      businessId: 'vending',
      amountCents: dollars('100'),
      economy,
    });
    expect(result).toMatchObject({ ok: true, cashChangeCents: dollars('80') });
    expect(firstOf(stateAfter(result))).toMatchObject({
      investor: { receivedCents: dollars('20') },
    });
    expect(stateAfter(result).shareholderPayouts).toEqual([]);
  });
});

describe('buying an investor out (BUS24)', () => {
  it('costs at least 110 percent of what they put in, and their part of the treasury', () => {
    const result = buyOut(joined());
    expect(result).toMatchObject({ ok: true, cashChangeCents: dollars('-264') });
    expect(firstOf(stateAfter(result))).toMatchObject({
      treasuryCents: dollars('992'),
      investor: { status: 'left' },
    });
    expect(buyOut(joined(), dollars('1'))).toEqual({ ok: false, error: 'STALE_QUOTE' });
    expect(buyOut(owning(local()))).toEqual({ ok: false, error: 'NO_INVESTOR_OFFER' });
  });

  it('must happen before going public', () => {
    const listing = { businessId: 'vending', floatPercent: 20, ticker: 'SNAX', economy };
    const list = (state: GameState) => applyGoPublic(state, { ...listing, reservedTickers: [] });
    const aboard = joined({ stage: 4 });
    expect(list(aboard)).toEqual({ ok: false, error: 'INVESTOR_ABOARD' });
    expect(list(stateAfter(buyOut(aboard)))).toMatchObject({ ok: true });
  });
});
