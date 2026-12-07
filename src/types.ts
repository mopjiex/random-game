export interface Game {
  id: string
  name: string
  active: boolean
  color: string
}

export interface SpinResult {
  gameId: string
  name: string
  time: number
  number: number
}

export interface StorageData {
  games: Game[]
  history: SpinResult[]
  wins: Record<string, number>
  spins: number
  muted: boolean
}
