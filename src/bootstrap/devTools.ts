import { reloadAppAsync } from 'expo';
import {
  getAppleStoreEnvironmentAsync,
  nativeApplicationVersion,
  nativeBuildVersion,
} from 'expo-application';
import { channel, runtimeVersion, updateId } from 'expo-updates';

import {
  applySaveEdit,
  editSave,
  type SaveEdit,
  type SaveEditResult,
} from '@/application/devMenu/saveEdits';
import type { Game } from '@/application/game';
import { getContent } from '@/content';
import { deviceClock } from '@/infrastructure/deviceClock';
import { openExpoSqliteDriver } from '@/infrastructure/expoSqliteDriver';
import { openSqlSaveStore } from '@/infrastructure/sqlSaveStore';

import { SAVE_DATABASE_NAME } from './deviceGame';

export type DevMenuAccess = 'allowed' | 'denied';

const TESTFLIGHT_CHANNEL = 'preview';
const TESTFLIGHT_STORE = 'sandbox';
const SHEET_CLOSE_MS = 800;

export async function devMenuAccess(): Promise<DevMenuAccess> {
  if (channel !== TESTFLIGHT_CHANNEL) return 'denied';
  try {
    return (await getAppleStoreEnvironmentAsync()) === TESTFLIGHT_STORE ? 'allowed' : 'denied';
  } catch {
    return 'denied';
  }
}

async function editStoredSave(edit: SaveEdit): Promise<SaveEditResult> {
  try {
    const store = await openSqlSaveStore(await openExpoSqliteDriver(SAVE_DATABASE_NAME));
    return await editSave(store, { edit, content: getContent() });
  } catch {
    return { status: 'refused', reason: 'The change could not be saved.' };
  }
}

const sheetsClosed = () =>
  new Promise<void>((resolve) => {
    deviceClock.schedule(SHEET_CLOSE_MS, resolve);
  });

export async function editSaveAndRestart(
  game: Game,
  change: { readonly edit: SaveEdit; readonly closeSheets: () => void },
): Promise<SaveEditResult> {
  if ((await devMenuAccess()) === 'denied')
    return { status: 'refused', reason: 'The dev menu only works in TestFlight.' };
  const preview = applySaveEdit(game.getSnapshot().state, change.edit, getContent());
  if (preview.status === 'refused') return preview;
  change.closeSheets();
  await sheetsClosed();
  await game.flushTaps();
  await game.pause();
  const result = await editStoredSave(change.edit);
  await (result.status === 'edited' ? reloadAppAsync('Dev menu') : game.resume());
  return result;
}

export function buildDetails() {
  return {
    version: `${nativeApplicationVersion ?? 'unknown'} (${nativeBuildVersion ?? 'unknown'})`,
    channel: channel ?? 'none',
    update: updateId ?? 'built in',
    runtime: runtimeVersion ?? 'unknown',
  };
}
