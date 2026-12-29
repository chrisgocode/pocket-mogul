import { Platform } from 'react-native';
import { revenueCatBilling } from '@/infrastructure/revenueCatBilling';
import { nativeRevenueCat, nativeRevenueCatEvidence } from '@/infrastructure/nativeRevenueCat';
import { nativeStoreKit } from '@/infrastructure/nativeStoreKit';
import { installBillingValidationDriver } from './billingValidation';
import { randomUUID } from 'expo-crypto';

import { createGame, type GamePorts, type OpenedGame } from '@/application/game';
import { getContent } from '@/content';
import { deviceClock } from '@/infrastructure/deviceClock';
import { expoNotifications } from '@/infrastructure/expoNotifications';
import { openExpoSqliteDriver } from '@/infrastructure/expoSqliteDriver';
import { googleMobileAds } from '@/infrastructure/googleMobileAds';
import { localTelemetrySink } from '@/infrastructure/localTelemetrySink';
import { openSqlSaveStore } from '@/infrastructure/sqlSaveStore';

import { deviceUsage } from './deviceUsage';
import { reachStartupStep } from './startupProgress';

export const SAVE_DATABASE_NAME = 'pocket-mogul.db';
const DEVELOPMENT_TELEMETRY_EVENTS_KEPT = 500;

function deviceTelemetry(): Pick<GamePorts, 'telemetry' | 'usageSharing'> {
  if (__DEV__) return { telemetry: localTelemetrySink(DEVELOPMENT_TELEMETRY_EVENTS_KEPT) };
  const usage = deviceUsage();
  return usage === undefined ? {} : { telemetry: usage, usageSharing: usage.sharing };
}

let deviceGame: Promise<OpenedGame> | undefined;

async function startDeviceGame(): Promise<OpenedGame> {
  reachStartupStep('database');
  const driver = await openExpoSqliteDriver(SAVE_DATABASE_NAME);
  const { validation, ...billing } = deviceBilling();
  const opened = await createGame({
    clock: deviceClock,
    store: await openSqlSaveStore(driver),
    content: getContent(),
    ads: googleMobileAds(),
    notifications: expoNotifications(),
    ...billing,
    createId: randomUUID,
    onStartupStep: reachStartupStep,
    ...deviceTelemetry(),
  });
  if (opened.status === 'ready' && validation !== undefined)
    installBillingValidationDriver({
      game: opened.game,
      probe: nativeRevenueCatEvidence,
      validation,
    });
  return opened;
}

function deviceBilling() {
  try {
    const raw = process.env.EXPO_PUBLIC_BILLING_VALIDATION;
    const config: unknown = raw === undefined ? undefined : JSON.parse(raw);
    return revenueCatBilling({
      config,
      platform: Platform.OS,
      runtime: nativeRevenueCat,
      ...(Platform.OS === 'ios'
        ? { storeKit: { evidence: nativeStoreKit, clock: deviceClock } }
        : {}),
    });
  } catch {
    return revenueCatBilling({
      config: undefined,
      platform: Platform.OS,
      runtime: nativeRevenueCat,
    });
  }
}

export function loadDeviceGame(): Promise<OpenedGame> {
  deviceGame ??= startDeviceGame().catch((error: unknown) => {
    deviceGame = undefined;
    throw error;
  });
  return deviceGame;
}
