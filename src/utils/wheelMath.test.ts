import { describe, expect, it } from 'vitest'
import { normalizeAngle, sectorAtPointer, spinProgress, stopAngle } from './wheelMath'

describe('wheel geometry', () => {
  it('normalizes signed angles and full revolutions', () => {
    expect(normalizeAngle(-361)).toBe(359)
    expect(normalizeAngle(721)).toBe(1)
    expect(normalizeAngle(-720)).toBe(0)
  })

  it('reads sectors clockwise from the top with inverse wheel rotation', () => {
    expect(sectorAtPointer(0, 4)).toBe(0)
    expect(sectorAtPointer(-90, 4)).toBe(1)
    expect(sectorAtPointer(90, 4)).toBe(3)
    expect(sectorAtPointer(359, 4)).toBe(0)
  })

  it('aligns the selected sector for variable sizes, starting angles and offsets', () => {
    for (const count of [2, 3, 10, 37, 1000]) {
      for (const from of [-830, 0, 137.39, 719.99]) {
        for (let index = 0; index < count; index++) {
          for (const offset of [-0.35, 0, 0.35]) {
            const turns = 5 + index % 5
            const final = stopAngle(from, index, count, turns, offset)
            expect(sectorAtPointer(final, count)).toBe(index)
            expect(Math.floor((final - from) / 360)).toBe(turns)
          }
        }
      }
    }
  })

  it('accelerates from rest and eases to a stop', () => {
    expect(spinProgress(0)).toBe(0)
    expect(spinProgress(1)).toBe(1)
    expect(spinProgress(0.02) - spinProgress(0.01)).toBeGreaterThan(spinProgress(0.01))
    expect(1 - spinProgress(0.99)).toBeLessThan(spinProgress(0.99) - spinProgress(0.98))
    for (let time = 1; time <= 100; time++) {
      expect(spinProgress(time / 100)).toBeGreaterThan(spinProgress((time - 1) / 100))
    }
  })
})
