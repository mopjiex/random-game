import { onBeforeUnmount, ref, shallowRef } from 'vue'
import type { Game } from '../types'
import { randomIndex } from '../utils/random'
import { normalizeAngle, spinProgress, stopAngle } from '../utils/wheelMath'
import { useWheelPhysics } from './useWheelPhysics'

export function useRoulette(onTick: (intensity: number) => void, onWin: (game: Game) => void) {
  const spinning = ref(false)
  const winner = shallowRef<Game>()
  const physics = useWheelPhysics()
  let angle = 0
  let frame = 0

  function start(games: Game[], rotor: HTMLElement, pointer: HTMLElement, reducedMotion: boolean) {
    if (spinning.value || games.length < 2) return
    const count = games.length
    const index = randomIndex(count)
    const selected = games[index]
    const from = normalizeAngle(angle)
    const turns = 5 + randomIndex(5)
    const final = stopAngle(from, index, count, turns, (Math.random() - 0.5) * 0.7)
    const duration = 5000 + Math.random() * 3000
    const slice = 360 / count
    let previousAngle = from
    let started: number | undefined
    let previousTime: number | undefined
    physics.stop()
    pointer.style.setProperty('--kick', '0deg')
    winner.value = undefined
    spinning.value = true

    function render(rotation: number) {
      rotor.style.transform = 'rotate(' + rotation + 'deg)'
    }

    function animate(now: number) {
      started ??= now
      previousTime ??= now
      const time = Math.min(1, (now - started) / duration)
      angle = from + (final - from) * spinProgress(time)
      const seconds = (now - previousTime) / 1000
      if (Math.floor(angle / slice) > Math.floor(previousAngle / slice)) {
        const intensity = Math.min(1, (angle - previousAngle) / Math.max(seconds, 0.001) / 1300)
        if (!reducedMotion) physics.impact(intensity)
        onTick(intensity)
      }
      if (!reducedMotion) {
        render(angle)
        physics.advance(seconds, pointer)
      }
      previousAngle = angle
      previousTime = now
      if (time < 1) {
        frame = requestAnimationFrame(animate)
        return
      }
      // Equivalent transform, with bounded angles between successive spins.
      angle = normalizeAngle(final)
      render(angle)
      spinning.value = false
      winner.value = selected
      if (!reducedMotion) physics.settle(pointer)
      onWin(selected)
    }

    frame = requestAnimationFrame(animate)
  }

  onBeforeUnmount(() => cancelAnimationFrame(frame))
  return { spinning, winner, start }
}
