import type { Switch } from '@/domain/settings';

import type { SerialQueue } from './serialQueue';

export type SharingStatus = Switch | 'loading';

export type UsageSharing = {
  readonly getSnapshot: () => SharingStatus;
  readonly subscribe: (listener: () => void) => () => void;
  readonly choose: (choice: Switch) => Promise<void>;
};

export type ChoiceStore = {
  readonly readChoice: () => Promise<Switch>;
  readonly saveChoice: (choice: Switch) => Promise<void>;
};

export function usageChoice(store: ChoiceStore, storage: SerialQueue) {
  const listeners = new Set<() => void>();
  let status: SharingStatus = 'loading';
  const change = (next: SharingStatus) => {
    status = next;
    for (const listener of listeners) listener();
  };
  storage
    .run(store.readChoice)
    .then((stored) => change(status === 'loading' ? stored : status))
    .catch(() => undefined);
  const sharing: UsageSharing = {
    getSnapshot: () => status,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    choose: async (choice) => {
      const previous = status;
      change(choice);
      try {
        await storage.run(() => store.saveChoice(choice));
      } catch {
        change(previous);
      }
    },
  };
  return { sharing, allowed: () => status === 'on' };
}
