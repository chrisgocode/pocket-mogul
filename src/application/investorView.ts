import type { Content } from '@/content';
import { findOwnedBusiness } from '@/domain/business/commands';
import { cashPerMinuteCents } from '@/domain/business/core';
import { findBusiness, type BusinessPricing } from '@/domain/business/definition';
import { NO_INVESTOR, type Investor } from '@/domain/business/investorRules';
import { buyBackCents, investorOffer, investorTreasuryCents } from '@/domain/business/investors';
import type { OwnedBusiness } from '@/domain/business/owned';
import type { MoneyCents } from '@/domain/money';

import { affordability, type Affordability } from './affordability';
import { selectCashCents, stateWithUnsavedIncome } from './cashView';
import { businessEconomy } from './economy';
import type { GameSnapshot } from './game';

export type InvestorOfferView = {
  readonly status: 'offered';
  readonly investor: Investor;
  readonly amountCents: MoneyCents;
  readonly treasuryCents: MoneyCents;
  readonly keepPercent: number;
  readonly cashPerMinuteCents: MoneyCents;
  readonly nextCashPerMinuteCents: MoneyCents;
};

export type InvestorPartnerView = Affordability & {
  readonly status: 'partner';
  readonly name: string;
  readonly about: string;
  readonly sharePercent: number;
  readonly investedCents: MoneyCents;
  readonly receivedCents: MoneyCents;
  readonly priceCents: MoneyCents;
  readonly treasuryShareCents: MoneyCents;
  readonly cashPerMinuteCents: MoneyCents;
  readonly nextCashPerMinuteCents: MoneyCents;
};

export type InvestorView = { readonly status: 'none' } | InvestorOfferView | InvestorPartnerView;

const NONE: InvestorView = { status: 'none' };
const WHOLE_PERCENT = 100;

type Context = {
  readonly owned: OwnedBusiness;
  readonly pricing: BusinessPricing;
  readonly content: Content;
  readonly cashCents: MoneyCents;
  readonly seed: string;
};

function partnerView(context: Context): InvestorView {
  const { owned, pricing, content } = context;
  const { investor: stake } = owned;
  const priceCents = buyBackCents(owned, { pricing, rules: content.investors });
  if (stake.status !== 'partner' || priceCents === undefined) return NONE;
  const investor = content.investors.list.find((each) => each.id === stake.investorId);
  return {
    status: 'partner',
    name: investor?.name ?? 'Your investor',
    about: investor?.about ?? 'A silent partner',
    sharePercent: stake.sharePercent,
    investedCents: stake.investedCents,
    receivedCents: stake.receivedCents,
    priceCents,
    treasuryShareCents: investorTreasuryCents(owned),
    cashPerMinuteCents: cashPerMinuteCents(owned, pricing),
    nextCashPerMinuteCents: cashPerMinuteCents({ ...owned, investor: NO_INVESTOR }, pricing),
    ...affordability(priceCents, context.cashCents),
  };
}

function offerView({ owned, pricing, content, seed }: Context): InvestorView {
  const offer = investorOffer(owned, { pricing, rules: content.investors, seed });
  if (offer === undefined) return NONE;
  const { investor, amountCents } = offer;
  const joined: OwnedBusiness = {
    ...owned,
    investor: {
      status: 'partner',
      investorId: investor.id,
      sharePercent: investor.sharePercent,
      investedCents: amountCents,
      receivedCents: amountCents,
      shareRemainder: 0,
    },
  };
  return {
    status: 'offered',
    investor,
    amountCents,
    treasuryCents: owned.treasuryCents,
    keepPercent: WHOLE_PERCENT - investor.sharePercent,
    cashPerMinuteCents: cashPerMinuteCents(owned, pricing),
    nextCashPerMinuteCents: cashPerMinuteCents(joined, pricing),
  };
}

export function selectInvestor(
  snapshot: GameSnapshot,
  request: { readonly businessId: string; readonly content: Content },
): InvestorView {
  const { businessId, content } = request;
  const state = stateWithUnsavedIncome(snapshot, content);
  const { catalog, rules } = businessEconomy(content);
  const owned = findOwnedBusiness(state, businessId);
  const definition = findBusiness(catalog, businessId);
  if (owned === undefined || definition === undefined) return NONE;
  const context: Context = {
    owned,
    pricing: { definition, rules },
    content,
    cashCents: selectCashCents(snapshot, content),
    seed: state.market.seed,
  };
  return owned.investor.status === 'partner' ? partnerView(context) : offerView(context);
}
