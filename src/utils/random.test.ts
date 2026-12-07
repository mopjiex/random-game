import { describe, expect, it } from 'vitest'
import { randomIndex } from './random'

describe('randomIndex', () => {
  it('covers the first and last buckets', () => {
    expect(randomIndex(10, () => 0)).toBe(0)
    expect(randomIndex(10, () => 1 - Number.EPSILON)).toBe(9)
    expect(randomIndex(1, () => 0.99)).toBe(0)
  })

  it('assigns equal intervals to every choice', () => {
    for (const count of [2, 3, 10, 121]) {
      const buckets = Array<number>(count).fill(0)
      for (let sample = 0; sample < count * 20; sample++) {
        const draw = (sample + 0.5) / (count * 20)
        buckets[randomIndex(count, () => draw)]++
      }
      expect(buckets).toEqual(Array<number>(count).fill(20))
    }
  })

  it('rejects invalid choice counts', () => {
    for (const count of [0, -2, 1.5, Infinity, NaN]) {
      expect(() => randomIndex(count)).toThrow(RangeError)
    }
  })
})
