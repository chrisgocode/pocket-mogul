import type { CommandResult } from '@/domain/commands';
import type { GameState } from '@/domain/gameState';
import { moneyCents, type MoneyCents } from '@/domain/money';
import { spend } from '@/domain/pricing';

import { changed, lookUpOwned, type BusinessOrder } from './commands';
import type { InvestorRules } from './investorRules';
import { buyBackCents, investorOffer, investorTreasuryCents } from './investors';

type InvestorDeal = { readonly businessId: string; readonly amountCents: MoneyCents };

export type AcceptInvestor = InvestorDeal & { readonly type: 'AcceptInvestor' };
export type BuyOutInvestor = InvestorDeal & { readonly type: 'BuyOutInvestor' };

type InvestorOrder = BusinessOrder & InvestorDeal & { readonly rules: InvestorRules };

export function applyAcceptInvestor(state: GameState, order: InvestorOrder): CommandResult {
  const found = lookUpOwned(state, order);
  if (!found.ok) return found;
  const { owned, pricing } = found;
  const offer = investorOffer(owned, { pricing, rules: order.rules, seed: state.market.seed });
  if (offer === undefined) return { ok: false, error: 'NO_INVESTOR_OFFER' };
  if (offer.amountCents !== order.amountCents) return { ok: false, error: 'STALE_QUOTE' };
  return changed(state, {
    ...owned,
    treasuryCents: moneyCents(owned.treasuryCents + offer.amountCents),
    investor: {
      status: 'partner',
      investorId: offer.investor.id,
      sharePercent: offer.investor.sharePercent,
      investedCents: offer.amountCents,
      receivedCents: moneyCents(0),
      shareRemainder: 0,
    },
  });
}

export function applyBuyOutInvestor(state: GameState, order: InvestorOrder): CommandResult {
  const found = lookUpOwned(state, order);
  if (!found.ok) return found;
  const { owned, pricing } = found;
  const price = buyBackCents(owned, { pricing, rules: order.rules });
  if (price === undefined) return { ok: false, error: 'NO_INVESTOR_OFFER' };
  if (price !== order.amountCents) return { ok: false, error: 'STALE_QUOTE' };
  const bought = changed(state, {
    ...owned,
    treasuryCents: moneyCents(owned.treasuryCents - investorTreasuryCents(owned)),
    investor: { status: 'left' },
  });
  return bought.ok ? spend(bought.state, price) : bought;
}
