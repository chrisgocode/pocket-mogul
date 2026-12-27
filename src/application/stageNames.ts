const STAGE_NAMES = ['Startup', 'Local', 'Regional', 'National', 'Global'] as const;

export const SPECIALTY_STAGE = 2;

export const STAGE_COUNT = STAGE_NAMES.length;

export function stageName(stage: number): string {
  return STAGE_NAMES[stage - 1] ?? `Stage ${stage}`;
}
