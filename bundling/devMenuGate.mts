import path from 'node:path';

type Environment = Readonly<Record<string, string | undefined>>;

const FEATURE = path.join(import.meta.dirname, '..', 'src', 'features', 'devMenu');

export const EMPTY_DEV_MENU = path.join(FEATURE, 'DevMenuSection.tsx');
export const TESTFLIGHT_DEV_MENU = path.join(FEATURE, 'TestFlightDevMenuSection.tsx');

const TESTFLIGHT_ONLY = 'testflight';
const PROFILES_WITH_DEV_MENU: ReadonlySet<string> = new Set(['', 'sandbox']);

export function bundlesDevMenu(environment: Environment): boolean {
  if (environment['DEV_MENU'] !== TESTFLIGHT_ONLY) return false;
  const profile = environment['EAS_BUILD_PROFILE'] ?? '';
  if (!PROFILES_WITH_DEV_MENU.has(profile))
    throw new Error(`DEV_MENU must never be set for the ${profile} build profile`);
  return true;
}

export function devMenuFile(filePath: string, environment: Environment): string {
  return filePath === EMPTY_DEV_MENU && bundlesDevMenu(environment)
    ? TESTFLIGHT_DEV_MENU
    : filePath;
}
