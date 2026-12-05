export type SettlementGate = {
  hold: () => () => void;
  pending: () => Promise<void> | undefined;
};

function latch() {
  const releases: (() => void)[] = [];
  const promise = new Promise<void>((resolve) => {
    releases.push(resolve);
  });
  return { promise, release: () => releases.forEach((release) => release()) };
}

export function settlementGate(): SettlementGate {
  let held: Promise<void> | undefined;
  return {
    hold() {
      const settling = latch();
      held = settling.promise;
      return () => {
        settling.release();
        if (held === settling.promise) held = undefined;
      };
    },
    pending: () => held,
  };
}

export async function afterSettling<T>(
  settling: Promise<void> | undefined,
  task: () => Promise<T>,
): Promise<T> {
  if (settling !== undefined) await settling;
  return task();
}
