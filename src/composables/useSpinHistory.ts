import type { Game, StorageData } from '../types'

export function useSpinHistory(state: StorageData) {
  function record(game: Game) {
    const result = { gameId: game.id, name: game.name, time: Date.now(), number: ++state.spins }
    state.history = [result, ...state.history].slice(0, 50)
    state.wins[game.id] = (state.wins[game.id] ?? 0) + 1
    return result
  }

  function clear() {
    state.history = []
  }

  return { record, clear }
}
