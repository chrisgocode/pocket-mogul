import { z } from 'zod';

import type { UsageBatch, UsageProperties, UsageService } from '@/application/usageReporting';
import type { Clock } from '@/application/ports';

const configSchema = z
  .object({
    service: z.literal('posthog'),
    host: z.enum(['https://us.i.posthog.com', 'https://eu.i.posthog.com']),
    projectKey: z.string().regex(/^phc_[A-Za-z0-9_-]+$/),
  })
  .strict();

export type PostHogConfig = z.infer<typeof configSchema>;

type Request = {
  readonly method: 'POST';
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
  readonly signal: AbortSignal;
};

export type PostHogRuntime = {
  readonly fetch: (url: string, request: Request) => Promise<{ readonly status: number }>;
  readonly clock: Pick<Clock, 'wallMs' | 'schedule'>;
  readonly build: UsageProperties;
};

const DELIVERY_TIMEOUT_MS = 10_000;
const FIRST_FAILURE_STATUS = 300;
const MALFORMED_STATUS = 400;
const TOO_LARGE_STATUS = 413;
const ANONYMOUS = { $process_person_profile: false, $geoip_disable: true };

export function readPostHogConfig(text: string | undefined): PostHogConfig | undefined {
  if (text === undefined || text === '') return undefined;
  try {
    return configSchema.safeParse(JSON.parse(text)).data;
  } catch {
    return undefined;
  }
}

const isoTime = (wallMs: number) => new Date(wallMs).toISOString();

function requestBody(config: PostHogConfig, runtime: PostHogRuntime, batch: UsageBatch): string {
  return JSON.stringify({
    api_key: config.projectKey,
    sent_at: isoTime(runtime.clock.wallMs()),
    batch: batch.events.map((event) => ({
      uuid: event.id,
      event: event.name,
      distinct_id: batch.installId,
      timestamp: isoTime(event.atWallMs),
      properties: { ...event.properties, ...runtime.build, ...ANONYMOUS },
    })),
  });
}

function delivery(status: number): Awaited<ReturnType<UsageService['deliver']>> {
  if (status < FIRST_FAILURE_STATUS) return 'accepted';
  const refused = status === MALFORMED_STATUS || status === TOO_LARGE_STATUS;
  return refused ? 'rejected' : 'unreachable';
}

export function postHogUsage(config: PostHogConfig, runtime: PostHogRuntime): UsageService {
  return {
    async deliver(batch) {
      const timeout = new AbortController();
      const cancel = runtime.clock.schedule(DELIVERY_TIMEOUT_MS, () => timeout.abort());
      try {
        const response = await runtime.fetch(`${config.host}/batch/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody(config, runtime, batch),
          signal: timeout.signal,
        });
        return delivery(response.status);
      } catch {
        return 'unreachable';
      } finally {
        cancel();
      }
    },
  };
}
