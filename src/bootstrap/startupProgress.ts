import type { StartupStep } from '@/application/game';

const progress: { step: StartupStep; listeners: Set<() => void> } = {
  step: 'database',
  listeners: new Set<() => void>(),
};

export function reachStartupStep(step: StartupStep): void {
  progress.step = step;
  for (const listener of progress.listeners) listener();
}

export function subscribeToStartupStep(listener: () => void): () => void {
  progress.listeners.add(listener);
  return () => {
    progress.listeners.delete(listener);
  };
}

export function readStartupStep(): StartupStep {
  return progress.step;
}
