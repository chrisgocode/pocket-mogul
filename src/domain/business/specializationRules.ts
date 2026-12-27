import type { MoneyCents } from '@/domain/money';

export const SPECIALIZATION_PATHS = ['steady', 'boom_and_bust', 'recession_proof'] as const;

export type SpecializationPath = (typeof SPECIALIZATION_PATHS)[number];
export type Specialization = SpecializationPath | 'none';

export type PathEffect = { readonly normalPercent: number; readonly slumpPercent: number };

export type SpecializationRules = {
  readonly fromStage: number;
  readonly changeCostDays: number;
  readonly minCostPercent: number;
  readonly paths: Readonly<Record<SpecializationPath, PathEffect>>;
};

export type ChooseSpecialization = {
  readonly type: 'ChooseSpecialization';
  readonly businessId: string;
  readonly path: SpecializationPath;
  readonly costCents: MoneyCents;
};
