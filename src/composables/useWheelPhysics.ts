import { onBeforeUnmount } from 'vue'

export function useWheelPhysics() {
  let displacement = 0
  let velocity = 0
  let frame = 0

  function advance(elapsed: number, pointer: HTMLElement) {
    let remaining = Math.min(0.05, elapsed)
    while (remaining > 0) {
      const step = Math.min(remaining, 0.005)
      velocity += (-900 * displacement - 21 * velocity) * step
      displacement += velocity * step
      remaining -= step
    }
    pointer.style.setProperty('--kick', displacement + 'deg')
  }

  function impact(intensity: number) {
    velocity = Math.min(560, Math.max(0, velocity) + 205 + intensity * 280)
  }

  function stop() {
    cancelAnimationFrame(frame)
    displacement = 0
    velocity = 0
  }

  function settle(pointer: HTMLElement) {
    let previous = performance.now()
    function animate(now: number) {
      advance((now - previous) / 1000, pointer)
      previous = now
      if (Math.abs(displacement) + Math.abs(velocity) > 0.15) {
        frame = requestAnimationFrame(animate)
      } else {
        stop()
        pointer.style.setProperty('--kick', '0deg')
      }
    }
    frame = requestAnimationFrame(animate)
  }

  onBeforeUnmount(stop)
  return { advance, impact, settle, stop }
}
