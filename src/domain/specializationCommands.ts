import { lookUpOwned, spendTreasury } from './business/commands';
import { specializationCostCents } from './business/specialization';
import type { ChooseSpecialization } from './business/specializationRules';
import { comebackBoostPercent } from './comebackRules';
import type { CommandResult } from './commands';
import { climateBpsFor, type DownturnEconomy } from './downturns';
import type { GameState } from './gameState';

export function applyChooseSpecialization(
  state: GameState,
  order: Omit<ChooseSpecialization, 'type'> & { readonly economy: DownturnEconomy | undefined },
): CommandResult {
  const { businessId, path, costCents, economy } = order;
  const rules = economy?.specializations;
  if (economy === undefined || rules === undefined)
    return { ok: false, error: 'SPECIALIZATION_LOCKED' };
  const found = lookUpOwned(state, { businessId, economy: economy.businesses });
  if (!found.ok) return found;
  const { owned, pricing } = found;
  if (owned.stage < rules.fromStage) return { ok: false, error: 'SPECIALIZATION_LOCKED' };
  const priceCents = specializationCostCents(owned, { pricing, rules });
  if (owned.specialization === path || priceCents !== costCents)
    return { ok: false, error: 'STALE_QUOTE' };
  const climateBps = climateBpsFor(path, {
    downturn: state.downturn,
    economy,
    boostPercent: comebackBoostPercent(state.comeback),
  });
  return spendTreasury(state, {
    owned,
    priceCents,
    improved: { ...owned, specialization: path, climateBps },
    expense: 'operating',
  });
}
