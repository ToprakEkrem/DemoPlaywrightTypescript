export type SortDirection = 'asc' | 'desc';

/** Checks whether numbers or strings are sorted (strings: locale aware, case-insensitive). */
export function isSorted<T extends string | number>(values: T[], direction: SortDirection = 'asc'): boolean {
  const sorted = sortValues(values, direction);
  return values.every((value, index) => value === sorted[index]);
}

export function sortValues<T extends string | number>(values: T[], direction: SortDirection = 'asc'): T[] {
  const copy = [...values];
  copy.sort((a, b) => {
    const result =
      typeof a === 'number' && typeof b === 'number'
        ? a - b
        : String(a).localeCompare(String(b), undefined, { sensitivity: 'base' });
    return direction === 'asc' ? result : -result;
  });
  return copy;
}

/** Picks `count` random, unique elements from an array. */
export function pickRandom<T>(values: readonly T[], count = 1): T[] {
  if (count > values.length) throw new Error(`Cannot pick ${count} items from ${values.length}`);
  return [...values].sort(() => Math.random() - 0.5).slice(0, count);
}
