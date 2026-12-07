export function randomIndex(count: number, next = Math.random): number {
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new RangeError('Expected a positive number of choices')
  }
  return Math.floor(next() * count)
}
