import type { ConfigContext, ExpoConfig } from 'expo/config';

const NEXT_PATCH = 'next-patch';

function nextPatch(version: string): string {
  const [major, minor, patch] = version.split('.').map(Number);
  return `${major}.${minor}.${(patch ?? 0) + 1}`;
}

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const name = config.name ?? '';
  const slug = config.slug ?? '';
  const version = config.version ?? '';
  const releaseVersion =
    process.env['APP_VERSION_TRACK'] === NEXT_PATCH ? nextPatch(version) : version;
  return { ...config, name, slug, version: releaseVersion };
}
