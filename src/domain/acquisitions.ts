import type { BuyMogulCompany } from './acquisitionOrders';
import type { CommandResult } from './commands';
import type { GameState } from './gameState';
import { moneyCents, type MoneyCents } from './money';
import { spend } from './pricing';
import { mogulFortunes, type RichListRules } from './richList';

export type Acquisition = {
  readonly mogulId: string;
  readonly priceCents: MoneyCents;
  readonly boughtDay: number;
  readonly remainder: number;
};

export type AcquisitionRules = { readonly priceBps: number; readonly paybackMinutes: number };

export type AcquisitionEconomy = {
  readonly richList: RichListRules;
  readonly rules: AcquisitionRules;
};

const BPS = 10_000n;
const MS_PER_MINUTE = 60_000n;

export function companyPriceCents(fortuneCents: MoneyCents, rules: AcquisitionRules): MoneyCents {
  return moneyCents((fortuneCents * BigInt(rules.priceBps)) / BPS);
}

export function companyIncomePerMinuteCents(
  priceCents: MoneyCents,
  rules: AcquisitionRules,
): MoneyCents {
  return moneyCents(priceCents / BigInt(rules.paybackMinutes));
}

export function acquisitionIncomePerMinuteCents(
  acquisitions: readonly Acquisition[],
  rules: AcquisitionRules,
): MoneyCents {
  return moneyCents(
    acquisitions.reduce<bigint>(
      (total, { priceCents }) => total + companyIncomePerMinuteCents(priceCents, rules),
      0n,
    ),
  );
}

export function acquisitionValueCents(acquisitions: readonly Acquisition[]): MoneyCents {
  return moneyCents(acquisitions.reduce<bigint>((total, { priceCents }) => total + priceCents, 0n));
}

export type CompanyEarning = { readonly mogulId: string; readonly earnedCents: MoneyCents };

type Settled = {
  readonly acquisitions: readonly Acquisition[];
  readonly earnings: readonly CompanyEarning[];
  readonly earnedCents: MoneyCents;
};

function settledCompany(
  acquisition: Acquisition,
  period: { readonly elapsedMs: number; readonly rules: AcquisitionRules },
) {
  const numerator =
    companyIncomePerMinuteCents(acquisition.priceCents, period.rules) * BigInt(period.elapsedMs) +
    BigInt(acquisition.remainder);
  return {
    acquisition: { ...acquisition, remainder: Number(numerator % MS_PER_MINUTE) },
    earning: { mogulId: acquisition.mogulId, earnedCents: moneyCents(numerator / MS_PER_MINUTE) },
  };
}

export function settleAcquisitions(
  acquisitions: readonly Acquisition[],
  period: { readonly elapsedMs: number; readonly rules: AcquisitionRules },
): Settled {
  const settled = acquisitions.map((acquisition) => settledCompany(acquisition, period));
  const earnings = settled.map(({ earning }) => earning);
  return {
    acquisitions: settled.map(({ acquisition }) => acquisition),
    earnings,
    earnedCents: moneyCents(
      earnings.reduce<bigint>((total, { earnedCents }) => total + earnedCents, 0n),
    ),
  };
}

export function applyBuyMogulCompany(
  state: GameState,
  order: Pick<BuyMogulCompany, 'mogulId' | 'priceCents'> & {
    readonly economy: AcquisitionEconomy;
  },
): CommandResult {
  const { richList, rules } = order.economy;
  const target = mogulFortunes(state.richList, richList).find(
    ({ mogul }) => mogul.id === order.mogulId,
  );
  if (target === undefined) return { ok: false, error: 'UNKNOWN_ASSET' };
  if (state.acquisitions.some(({ mogulId }) => mogulId === order.mogulId))
    return { ok: false, error: 'ALREADY_OWNED' };
  if (state.richList.status === 'none' || state.peakNetWorthCents < target.fortuneCents)
    return { ok: false, error: 'MOGUL_AHEAD' };
  const priceCents = companyPriceCents(target.fortuneCents, rules);
  if (priceCents !== order.priceCents) return { ok: false, error: 'STALE_QUOTE' };
  const bought: Acquisition = {
    mogulId: order.mogulId,
    priceCents,
    boughtDay: Math.floor(state.clock.simulationMs / richList.dayMs),
    remainder: 0,
  };
  return spend({ ...state, acquisitions: [...state.acquisitions, bought] }, priceCents);
}
