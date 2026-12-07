import { computed } from 'vue'
import type { Game, StorageData } from '../types'
import { cleanName, nameKey, palette } from './useLocalStorage'

export function useGameLibrary(state: StorageData) {
  const activeGames = computed(() => state.games.filter(game => game.active))

  function add(rawNames: string[]) {
    const keys = new Set(state.games.map(game => nameKey(game.name)))
    const additions: Game[] = []
    for (const rawName of rawNames) {
      const name = cleanName(rawName)
      if (!name || keys.has(nameKey(name))) continue
      keys.add(nameKey(name))
      additions.push({
        id: Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''),
        name,
        active: true,
        color: palette[(state.games.length + additions.length) % palette.length],
      })
    }
    if (additions.length) state.games = state.games.concat(additions)
    return additions.length
  }

  function rename(game: Game, rawName: string) {
    const name = cleanName(rawName)
    if (!name || state.games.some(item => item.id !== game.id && nameKey(item.name) === nameKey(name))) {
      return false
    }
    game.name = name
    return true
  }

  function remove(game: Game) {
    state.games = state.games.filter(item => item.id !== game.id)
    delete state.wins[game.id]
  }

  function clear() {
    state.games = []
    state.wins = Object.create(null)
  }

  return { activeGames, add, rename, remove, clear }
}
