const BPS_PER_PERCENT = 100;
const PERCENT_DECIMALS = 2;

export function hourlyYieldText(bps: number): string {
  return `${(bps / BPS_PER_PERCENT).toFixed(PERCENT_DECIMALS)}% an hour`;
}
