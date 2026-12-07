import { reactive, watch } from 'vue'
import type { Game, SpinResult, StorageData } from '../types'

export const palette = ['#ad3ca6', '#c04167', '#ba603a', '#9b772c', '#4a8843',
  '#238e77', '#247ba5', '#4359bd', '#694abb', '#8a42bd']

const storageKey = 'game-roulette:v1'
const demoNames = ['Cyberpunk 2077', 'Elden Ring', "Baldur's Gate 3", 'Red Dead Redemption 2',
  'Minecraft', 'Terraria', 'The Witcher 3', 'Hades', 'Hollow Knight', 'Counter-Strike 2']

export const cleanName = (name: string) => name.trim().replace(/\s+/gu, ' ')
export const nameKey = (name: string) => name.toLowerCase()

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[\w-]{1,80}$/.test(value) && !(value in Object.prototype)
}

function restoreGames(raw: unknown[]): Game[] {
  const ids = new Set<string>()
  const names = new Set<string>()

  return raw.flatMap((item, index) => {
    if (!isRecord(item) || !isId(item.id) || typeof item.name !== 'string') return []
    const name = cleanName(item.name)
    const key = nameKey(name)
    if (!name || ids.has(item.id) || names.has(key)) return []
    ids.add(item.id)
    names.add(key)
    return [{
      id: item.id, name, active: typeof item.active === 'boolean' ? item.active : true,
      color: typeof item.color === 'string' && /^#[\da-f]{6}$/i.test(item.color)
        ? item.color : palette[index % palette.length],
    }]
  })
}

function restoreHistory(raw: unknown[]): SpinResult[] {
  const numbers = new Set<number>()
  return raw.flatMap((item) => {
    if (!isRecord(item) || !isId(item.gameId) || typeof item.name !== 'string' ||
        !item.name.trim() || !isCount(item.time) || item.time > 8.64e15 ||
        !isCount(item.number) || item.number === 0 || numbers.has(item.number)) return []
    numbers.add(item.number)
    return [{ gameId: item.gameId, name: cleanName(item.name), time: item.time, number: item.number }]
  }).sort((a, b) => b.number - a.number).slice(0, 50)
}

function restore(): StorageData {
  let raw: Record<string, unknown> = {}
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (isRecord(parsed)) raw = parsed
  } catch {
    // Storage may be unavailable or contain malformed JSON.
  }
  const history = Array.isArray(raw.history) ? restoreHistory(raw.history) : []
  const games = Array.isArray(raw.games) ? restoreGames(raw.games) : demoNames.map((name, index) => ({
    id: 'demo-' + index, name, active: true, color: palette[index],
  }))
  const wins: Record<string, number> = Object.create(null)
  const historyWins: Record<string, number> = Object.create(null)

  if (isRecord(raw.wins)) {
    for (const [id, count] of Object.entries(raw.wins)) {
      if (isId(id) && isCount(count)) wins[id] = count
    }
  }
  for (const result of history) {
    historyWins[result.gameId] = (historyWins[result.gameId] ?? 0) + 1
    wins[result.gameId] = Math.max(wins[result.gameId] ?? 0, historyWins[result.gameId])
  }

  return {
    games, history, wins, muted: raw.muted === true,
    spins: Math.max(isCount(raw.spins) ? raw.spins : 0, history[0]?.number ?? 0),
  }
}

export function useLocalStorage() {
  const state = reactive(restore())
  watch(state, () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // The current session can continue if the quota or storage is unavailable.
    }
  })
  return state
}
