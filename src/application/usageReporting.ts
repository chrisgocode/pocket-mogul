import type { CancelTimer, Clock } from './ports';
import { serialQueue, type SerialQueue } from './serialQueue';
import type { TelemetryEvent, TelemetryEventName, TelemetryPort } from './telemetry';
import { usageChoice, type ChoiceStore, type UsageSharing } from './usageSharing';

export type UsageProperties = Readonly<Record<string, string | number | boolean>>;

export type UsageEvent = {
  readonly id: string;
  readonly name: string;
  readonly atWallMs: number;
  readonly properties: UsageProperties;
};

export type UsageBatch = { readonly installId: string; readonly events: readonly UsageEvent[] };

export type UsageOutbox = ChoiceStore & {
  readonly append: (event: UsageEvent) => Promise<void>;
  readonly oldest: (limit: number) => Promise<UsageBatch>;
  readonly remove: (eventIds: readonly string[]) => Promise<void>;
};

export type UsageService = {
  readonly deliver: (batch: UsageBatch) => Promise<'accepted' | 'rejected' | 'unreachable'>;
};

export type UsagePorts = {
  readonly outbox: UsageOutbox;
  readonly service: UsageService;
  readonly clock: Pick<Clock, 'wallMs' | 'schedule'>;
  readonly createId: () => string;
};

export type UsageReporter = TelemetryPort & { readonly sharing: UsageSharing };

export const SEND_DELAY_MS = 30_000;
export const RETRY_DELAY_MS = 300_000;
export const BATCH_LIMIT = 100;
const CENTS_PER_DOLLAR = 100;
const MS_PER_MINUTE = 60_000;

const DISPATCH: Readonly<Record<TelemetryEventName, 'now' | 'soon' | 'never'>> = {
  session_started: 'now',
  session_ended: 'now',
  store_opened: 'soon',
  checkout_started: 'soon',
  checkout_finished: 'now',
  goal_completed: 'soon',
  tutorial_step: 'soon',
  first_business: 'soon',
  wallet_upgrade: 'soon',
  business_closed: 'soon',
  rental_started: 'soon',
  offline_settled: 'soon',
  ad_rewarded: 'soon',
  ad_interstitial_shown: 'soon',
  ad_app_open_shown: 'soon',
  ad_clicked: 'soon',
  save_failed: 'soon',
  migration_completed: 'soon',
  business_upgrade: 'never',
  incident: 'never',
  trade_executed: 'never',
  taps_aggregated: 'never',
  ad_requested: 'never',
  boost_activated: 'never',
  ad_interstitial_suppressed: 'never',
  purchase_operation: 'never',
};

function usageProperties(event: TelemetryEvent, sessionId: string): UsageProperties {
  const { peakNetWorthCents, ...state } = event.state;
  return {
    ...state,
    peakNetWorthDollars: Number(peakNetWorthCents) / CENTS_PER_DOLLAR,
    simulationMinutes: Math.floor(event.simulationMs / MS_PER_MINUTE),
    economyVersion: event.economyVersion,
    sessionId,
    ...event.details,
  };
}

function courier(ports: UsagePorts, storage: SerialQueue, allowed: () => boolean) {
  const deliveries = serialQueue();
  let cancelTimer: CancelTimer | undefined;
  const deliverOldest = async (): Promise<void> => {
    const batch = await storage.run(() => ports.outbox.oldest(BATCH_LIMIT));
    if (batch.events.length === 0 || !allowed()) return;
    if ((await ports.service.deliver(batch)) === 'unreachable') {
      sendWithin(RETRY_DELAY_MS);
      return;
    }
    await storage.run(() => ports.outbox.remove(batch.events.map((event) => event.id)));
    if (batch.events.length === BATCH_LIMIT) await deliverOldest();
  };
  const sendNow = () => {
    cancelTimer?.();
    cancelTimer = undefined;
    deliveries.run(deliverOldest).catch(() => undefined);
  };
  const sendWithin = (delayMs: number) => {
    cancelTimer ??= ports.clock.schedule(delayMs, sendNow);
  };
  return { sendNow, sendSoon: () => sendWithin(SEND_DELAY_MS) };
}

export function usageReporter(ports: UsagePorts): UsageReporter {
  const storage = serialQueue();
  const { allowed, sharing } = usageChoice(ports.outbox, storage);
  const { sendNow, sendSoon } = courier(ports, storage, allowed);
  let sessionId = ports.createId();
  const keep = async (event: UsageEvent) => {
    if (allowed()) await ports.outbox.append(event);
  };
  return {
    sharing,
    record(event) {
      const dispatch = DISPATCH[event.name];
      if (dispatch === 'never') return;
      if (event.name === 'session_started' && event.details['launch'] === 'return')
        sessionId = ports.createId();
      const usage = {
        id: ports.createId(),
        name: event.name,
        atWallMs: ports.clock.wallMs(),
        properties: usageProperties(event, sessionId),
      };
      storage
        .run(() => keep(usage))
        .then(dispatch === 'now' ? sendNow : sendSoon)
        .catch(() => undefined);
    },
  };
}
