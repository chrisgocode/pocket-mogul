import type { Clock } from '@/application/ports';

function localDayKey(wallMs: number): string {
  const day = new Date(wallMs);
  return `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
}

const MINUTES_PER_HOUR = 60;

function localMinuteOfDay(wallMs: number): number {
  const time = new Date(wallMs);
  return time.getHours() * MINUTES_PER_HOUR + time.getMinutes();
}

export const deviceClock: Clock = {
  monotonicMs: () => performance.now(),
  wallMs: () => Date.now(),
  localDayKey,
  localMinuteOfDay,
  schedule(delayMs, task) {
    const timer = setTimeout(task, delayMs);
    return () => clearTimeout(timer);
  },
};
