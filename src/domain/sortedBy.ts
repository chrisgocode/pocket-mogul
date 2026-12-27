type Before<Value> = (value: Value, other: Value) => boolean;

function inserted<Value>(sorted: readonly Value[], entry: { value: Value; before: Before<Value> }) {
  const index = sorted.findIndex((existing) => entry.before(entry.value, existing));
  if (index === -1) return [...sorted, entry.value];
  return [...sorted.slice(0, index), entry.value, ...sorted.slice(index)];
}

export function sortedBy<Value>(values: readonly Value[], before: Before<Value>): readonly Value[] {
  return values.reduce<readonly Value[]>(
    (sorted, value) => inserted(sorted, { value, before }),
    [],
  );
}
