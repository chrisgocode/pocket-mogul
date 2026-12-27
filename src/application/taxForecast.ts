import { businessTaxSource } from '@/domain/tax/sources';
import type { Content } from '@/content';
import { ownerShares } from '@/domain/business/ownerShares';
import { quoteBusinessDay } from '@/domain/business/core';
import type { GameState } from '@/domain/gameState';
import { moneyCents } from '@/domain/money';
import { assessPool, emptyTaxPool } from '@/domain/tax/assessment';
import { TAX_SHARES } from '@/domain/tax/types';

import { businessEconomy } from './economy';

const MS_PER_MINUTE = 60_000n;

export function businessTaxForecast(
  state: GameState,
  request: { businessId: string; content: Content },
) {
  const owned = state.businesses.find((b) => b.definitionId === request.businessId);
  const economy = businessEconomy(request.content);
  const definition = economy.catalog.find((b) => b.id === request.businessId);
  if (owned === undefined || definition === undefined) return undefined;
  const shares = ownerShares(owned);
  const profit =
    owned.status === 'closed'
      ? 0n
      : quoteBusinessDay(owned, { definition, rules: economy.rules }).profitCents;
  const ownerProfitCents = moneyCents((profit * shares) / TAX_SHARES);
  const pool =
    state.tax.status === 'active'
      ? state.tax.pools[businessTaxSource(owned.definitionId)]
      : undefined;
  const rateBps = state.tax.status === 'active' ? state.tax.rateBps : 0;
  const tax = assessPool(
    {
      ...emptyTaxPool(),
      profitCents: ownerProfitCents,
      lossCents: carriedLoss(pool),
    },
    { source: owned.definitionId, atMs: 0, rateBps },
  );
  return {
    ownerProfitCents,
    taxCents: tax.taxCents,
    netCents: moneyCents(ownerProfitCents - tax.taxCents),
    perMinuteCents: moneyCents(
      ((ownerProfitCents - tax.taxCents) * MS_PER_MINUTE) / BigInt(economy.rules.dayMs),
    ),
  };
}

function carriedLoss(pool: { readonly lossCents: ReturnType<typeof moneyCents> } | undefined) {
  return pool?.lossCents ?? moneyCents(0);
}
