import {
  postHogUsage,
  readPostHogConfig,
  type PostHogConfig,
  type PostHogRuntime,
} from '@/infrastructure/postHogUsage';

import { fakeClock } from './testGame';

const config: PostHogConfig = {
  service: 'posthog',
  host: 'https://eu.i.posthog.com',
  projectKey: 'phc_test',
};

const batch = {
  installId: 'install-1',
  events: [
    {
      id: 'event-1',
      name: 'checkout_finished',
      atWallMs: 1_800_000_000_000,
      properties: { productId: 'pm_vip', outcome: 'delivered' },
    },
  ],
};

function service(fetch: PostHogRuntime['fetch'], clock = fakeClock(1_800_000_005_000)) {
  return postHogUsage(config, { fetch, clock, build: { appVersion: '1.4.0' } });
}

describe('PostHog delivery', () => {
  it('posts an anonymous batch with stable event ids and original times', async () => {
    const sent: { url: string; body: unknown }[] = [];
    const usage = service((url, request) => {
      sent.push({ url, body: JSON.parse(request.body) });
      return Promise.resolve({ status: 200 });
    });
    await expect(usage.deliver(batch)).resolves.toBe('accepted');
    expect(sent).toEqual([
      {
        url: 'https://eu.i.posthog.com/batch/',
        body: {
          api_key: 'phc_test',
          sent_at: '2027-01-15T08:00:05.000Z',
          batch: [
            {
              uuid: 'event-1',
              event: 'checkout_finished',
              distinct_id: 'install-1',
              timestamp: '2027-01-15T08:00:00.000Z',
              properties: {
                productId: 'pm_vip',
                outcome: 'delivered',
                appVersion: '1.4.0',
                $process_person_profile: false,
                $geoip_disable: true,
              },
            },
          ],
        },
      },
    ]);
  });

  it.each([
    [400, 'rejected'],
    [413, 'rejected'],
    [401, 'unreachable'],
    [429, 'unreachable'],
    [503, 'unreachable'],
  ] as const)('treats status %d as %s', async (status, expected) => {
    const usage = service(() => Promise.resolve({ status }));
    await expect(usage.deliver(batch)).resolves.toBe(expected);
  });

  it('gives up on a request that never answers', async () => {
    const clock = fakeClock(0);
    const usage = service(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new Error('aborted')));
        }),
      clock,
    );
    const delivering = usage.deliver(batch);
    clock.advance(10_000);
    await expect(delivering).resolves.toBe('unreachable');
  });
});

describe('PostHog configuration', () => {
  it('reads a complete configuration', () => {
    expect(readPostHogConfig(JSON.stringify(config))).toEqual(config);
  });

  it.each([
    undefined,
    '',
    'not json',
    JSON.stringify({ ...config, host: 'https://example.com' }),
    JSON.stringify({ ...config, projectKey: 'phx_personal_key' }),
  ])('stays off for %j', (text) => {
    expect(readPostHogConfig(text)).toBeUndefined();
  });
});
