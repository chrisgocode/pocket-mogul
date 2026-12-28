import { z } from 'zod';

import type { UsageEvent, UsageOutbox } from '@/application/usageReporting';
import { SWITCH_VALUES } from '@/domain/settings';

import type { SqlDriver, SqlExecutor } from './sqlDriver';

const EVENTS_KEPT = 1000;

const usageEvent = z.object({
  id: z.string(),
  name: z.string(),
  atWallMs: z.number(),
  properties: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});
const eventRows = z.array(
  z
    .object({ document: z.string() })
    .transform((row): UsageEvent => usageEvent.parse(JSON.parse(row.document))),
);
const installRow = z.object({ install_id: z.string(), sharing: z.enum(SWITCH_VALUES) });

async function prepare(sql: SqlExecutor, installId: string): Promise<void> {
  await sql.run(
    'CREATE TABLE IF NOT EXISTS usage_install (id INTEGER PRIMARY KEY CHECK (id = 1), install_id TEXT NOT NULL, sharing TEXT NOT NULL)',
  );
  await sql.run(
    'CREATE TABLE IF NOT EXISTS usage_events (position INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, document TEXT NOT NULL)',
  );
  await sql.run(
    "INSERT INTO usage_install (id, install_id, sharing) VALUES (1, ?, 'on') ON CONFLICT (id) DO NOTHING",
    [installId],
  );
}

const readInstall = async (sql: SqlExecutor) =>
  installRow.parse(await sql.first('SELECT install_id, sharing FROM usage_install WHERE id = 1'));

async function append(sql: SqlExecutor, event: UsageEvent): Promise<void> {
  await sql.run('INSERT INTO usage_events (id, document) VALUES (?, ?)', [
    event.id,
    JSON.stringify(event),
  ]);
  await sql.run(
    'DELETE FROM usage_events WHERE position <= (SELECT MAX(position) FROM usage_events) - ?',
    [EVENTS_KEPT],
  );
}

export function sqlUsageOutbox(
  openDriver: () => Promise<SqlDriver>,
  createId: () => string,
): UsageOutbox {
  const open = async () => {
    const driver = await openDriver();
    await driver.exclusive((sql) => prepare(sql, createId()));
    return driver;
  };
  let opened: Promise<SqlDriver> | undefined;
  const exclusive = async <T>(work: (sql: SqlExecutor) => Promise<T>): Promise<T> => {
    opened ??= open();
    return (await opened).exclusive(work);
  };
  return {
    readChoice: () => exclusive(async (sql) => (await readInstall(sql)).sharing),
    saveChoice: (choice) =>
      exclusive(async (sql) => {
        await sql.run('UPDATE usage_install SET sharing = ? WHERE id = 1', [choice]);
        if (choice === 'off') await sql.run('DELETE FROM usage_events');
      }),
    append: (event) => exclusive((sql) => append(sql, event)),
    oldest: (limit) =>
      exclusive(async (sql) => ({
        installId: (await readInstall(sql)).install_id,
        events: eventRows.parse(
          await sql.all('SELECT document FROM usage_events ORDER BY position LIMIT ?', [limit]),
        ),
      })),
    remove: (eventIds) =>
      exclusive((sql) =>
        sql.run('DELETE FROM usage_events WHERE id IN (SELECT value FROM json_each(?))', [
          JSON.stringify(eventIds),
        ]),
      ),
  };
}
