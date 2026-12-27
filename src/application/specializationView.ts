import type { Content } from '@/content';
import { findOwnedBusiness } from '@/domain/business/commands';
import { findBusiness } from '@/domain/business/definition';
import { specializationCostCents } from '@/domain/business/specialization';
import {
  SPECIALIZATION_PATHS,
  type PathEffect,
  type Specialization,
  type SpecializationPath,
} from '@/domain/business/specializationRules';
import type { MoneyCents } from '@/domain/money';

import { affordability, type Affordability } from './affordability';
import { stateWithUnsavedIncome } from './cashView';
import { downturnEconomy } from './economy';
import type { GameSnapshot } from './game';

export type PathOption = PathEffect & { readonly path: SpecializationPath };

export type OpenSpecialization = Affordability & {
  readonly status: 'open';
  readonly current: Specialization;
  readonly costCents: MoneyCents;
  readonly undecidedSlumpPercent: number;
  readonly options: readonly PathOption[];
};

type SpecializationView =
  | { readonly status: 'none' }
  | { readonly status: 'locked'; readonly fromStage: number }
  | OpenSpecialization;

export function selectSpecialization(
  snapshot: GameSnapshot,
  { businessId, content }: { readonly businessId: string; readonly content: Content },
): SpecializationView {
  const economy = downturnEconomy(content);
  const rules = economy?.specializations;
  const owned = findOwnedBusiness(stateWithUnsavedIncome(snapshot, content), businessId);
  if (economy === undefined || rules === undefined || owned === undefined)
    return { status: 'none' };
  const definition = findBusiness(economy.businesses.catalog, businessId);
  if (definition === undefined) return { status: 'none' };
  if (owned.stage < rules.fromStage) return { status: 'locked', fromStage: rules.fromStage };
  const pricing = { definition, rules: economy.businesses.rules };
  const costCents = specializationCostCents(owned, { pricing, rules });
  return {
    status: 'open',
    current: owned.specialization,
    costCents,
    undecidedSlumpPercent: economy.rules.slumpPercent,
    options: SPECIALIZATION_PATHS.map((path) => Object.assign({ path }, rules.paths[path])),
    ...affordability(costCents, owned.treasuryCents),
  };
}
