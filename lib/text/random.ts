/** One fair random integer from 0 to maxExclusive - 1. Values above the last full block are rejected. */
export function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 0) throw new Error("The range must be positive.");
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % maxExclusive;
}

export function randomBetween(min: number, max: number): number {
  return min + randomInt(max - min + 1);
}

/** Fisher-Yates shuffle with a fair random source. */
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

/** Pick `count` items. With `unique`, no item is used twice. */
export function pickItems<T>(items: T[], count: number, unique: boolean): T[] {
  if (!items.length || count < 1) return [];
  if (unique) return shuffle(items).slice(0, Math.min(count, items.length));
  return Array.from({ length: count }, () => items[randomInt(items.length)]);
}

/** Numbers in a range, without repeats when `unique` is on and the range is wide enough. */
export function pickNumbers(
  min: number,
  max: number,
  count: number,
  unique: boolean,
): number[] {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  const span = high - low + 1;
  if (unique) {
    if (count > span) return [];
    const chosen = new Set<number>();
    while (chosen.size < count) chosen.add(randomBetween(low, high));
    return [...chosen];
  }
  return Array.from({ length: count }, () => randomBetween(low, high));
}
