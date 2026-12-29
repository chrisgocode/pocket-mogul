import type { Clock } from './ports';
import type { PlayerTelemetry } from './telemetry';

const SESSION_BREAK_MS = 30_000;

export type PlaySession = {
  readonly left: () => void;
  readonly returned: (awayMs: number) => void;
};

export function playSession(
  clock: Pick<Clock, 'monotonicMs'>,
  send: (event: PlayerTelemetry) => void,
): PlaySession {
  let played = { beforeMs: 0, sinceMs: clock.monotonicMs() };
  send({ name: 'session_started', details: { launch: 'cold' } });
  return {
    left() {
      const nowMs = clock.monotonicMs();
      played = { beforeMs: played.beforeMs + nowMs - played.sinceMs, sinceMs: nowMs };
      send({ name: 'session_ended', details: { playedMs: Math.round(played.beforeMs) } });
    },
    returned(awayMs) {
      const continued = awayMs < SESSION_BREAK_MS;
      played = { beforeMs: continued ? played.beforeMs : 0, sinceMs: clock.monotonicMs() };
      if (continued) return;
      const details = { launch: 'return', awayMs: Math.round(awayMs) };
      send({ name: 'session_started', details });
    },
  };
}
