import { onBeforeUnmount } from 'vue'

type Cue = 'start' | 'tick' | 'winner' | 'action'

export function useSound(isMuted: () => boolean) {
  let context: AudioContext | undefined
  let lastTick = -Infinity
  let output: GainNode | undefined

  async function unlock() {
    if (isMuted()) return
    try {
      if (!context) {
        context = new AudioContext()
        output = context.createGain()
        output.connect(context.destination)
      }
      if (context.state === 'suspended' || context.state === 'interrupted') {
        await context.resume()
      }
    } catch {
      // Audio is optional in browsers that restrict Web Audio.
    }
  }

  function mute(muted: boolean) {
    if (context && output) output.gain.setValueAtTime(muted ? 0 : 1, context.currentTime)
  }

  function play(cue: Cue, intensity = 0.5) {
    if (!context || !output || isMuted() || context.state !== 'running') return
    const now = context.currentTime

    function note(frequency: number, delay: number, length: number, volume: number, type: OscillatorType, end = frequency) {
      if (!context || !output) return
      const time = now + delay
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, time)
      oscillator.frequency.exponentialRampToValueAtTime(end, time + length)
      envelope.gain.setValueAtTime(0.001, time)
      envelope.gain.exponentialRampToValueAtTime(volume, time + 0.006)
      envelope.gain.exponentialRampToValueAtTime(0.001, time + length)
      oscillator.connect(envelope).connect(output)
      oscillator.onended = () => {
        oscillator.disconnect()
        envelope.disconnect()
      }
      oscillator.start(time)
      oscillator.stop(time + length)
    }

    switch (cue) {
      case 'tick':
        if (now - lastTick < 0.058) return
        lastTick = now
        note(240 + intensity * 120, 0, 0.027, 0.024 + intensity * 0.028, 'triangle', 95)
        break
      case 'start':
        note(135, 0, 0.24, 0.075, 'sine', 390)
        break
      case 'winner':
        for (const [index, frequency] of [392, 494, 587, 784].entries()) {
          note(frequency, index * 0.085, 0.27, 0.06, 'triangle')
        }
        break
      case 'action':
        note(510, 0, 0.075, 0.035, 'sine', 700)
        break
    }
  }

  onBeforeUnmount(() => {
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  })

  return { unlock, mute, play }
}
