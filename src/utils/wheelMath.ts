export const revolution = 360

export function normalizeAngle(angle: number): number {
  const remainder = angle % revolution
  return remainder < 0 ? remainder + revolution : remainder || 0
}

export function sectorAtPointer(rotation: number, count: number): number {
  return Math.min(count - 1, Math.floor(normalizeAngle(-rotation) / (revolution / count)))
}

export function stopAngle(start: number, index: number, count: number, turns: number, offset: number): number {
  const sectorAngle = (index + 0.5 + offset) * revolution / count
  return start + revolution * turns + normalizeAngle(-sectorAngle - start)
}

// The integral of a velocity curve that ramps up quickly and tapers to zero.
const velocityExponent = 4
const accelerationRate = 16
const combinedRate = accelerationRate + velocityExponent
const totalArea = -Math.expm1(-velocityExponent) / velocityExponent -
  -Math.expm1(-combinedRate) / combinedRate

export function spinProgress(time: number): number {
  const area = -Math.expm1(-velocityExponent * time) / velocityExponent -
    -Math.expm1(-combinedRate * time) / combinedRate
  // The final smoothstep factor in the blend gives exactly zero terminal velocity.
  const progress = area / totalArea
  return progress + (1 - progress) * time ** 4
}
