import { nativeApplicationVersion } from 'expo-application';
import { randomUUID } from 'expo-crypto';
import { channel } from 'expo-updates';
import { Platform } from 'react-native';

import { usageReporter, type UsageReporter } from '@/application/usageReporting';
import { deviceClock } from '@/infrastructure/deviceClock';
import { openExpoSqliteDriver } from '@/infrastructure/expoSqliteDriver';
import { postHogUsage, readPostHogConfig } from '@/infrastructure/postHogUsage';
import { sqlUsageOutbox } from '@/infrastructure/sqlUsageOutbox';

const USAGE_DATABASE_NAME = 'pocket-mogul-usage.db';

export function deviceUsage(): UsageReporter | undefined {
  const config = readPostHogConfig(process.env.EXPO_PUBLIC_ANALYTICS);
  if (config === undefined) return undefined;
  return usageReporter({
    outbox: sqlUsageOutbox(() => openExpoSqliteDriver(USAGE_DATABASE_NAME), randomUUID),
    service: postHogUsage(config, {
      fetch,
      clock: deviceClock,
      build: {
        appVersion: nativeApplicationVersion ?? 'unknown',
        channel: channel ?? 'none',
        platform: Platform.OS,
      },
    }),
    clock: deviceClock,
    createId: randomUUID,
  });
}
