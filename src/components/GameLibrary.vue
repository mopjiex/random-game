<script setup lang="ts">
import { ref } from 'vue'
import { Gamepad2, Layers3, ListPlus, Plus, Trash2 } from 'lucide-vue-next'
import type { Game } from '../types'
import GameListItem from './GameListItem.vue'

const props = defineProps<{
  games: Game[]; activeCount: number; locked: boolean; winner?: Game; wins: Record<string, number>
  add: (name: string) => boolean; rename: (game: Game, name: string) => boolean
}>()
defineEmits<{ bulk: []; clear: []; toggle: [game: Game]; remove: [game: Game] }>()
const name = ref('')

function submit() {
  if (props.add(name.value)) name.value = ''
}
</script>

<template>
  <section class="panel library-panel" aria-labelledby="library-heading">
    <div class="panel-heading">
      <span class="section-icon"><Layers3 :size="19" /></span>
      <h2 id="library-heading">Библиотека игр</h2>
      <span class="counter" title="Активные игры / все игры"
        :aria-label="activeCount + ' активных из ' + games.length">{{ activeCount }} / {{ games.length }}</span>
    </div>
    <form class="add-form" @submit.prevent="submit">
      <input v-model="name" placeholder="Название игры" aria-label="Название игры"
        autocomplete="off" :disabled="locked" />
      <button class="small-primary" type="submit" :disabled="locked || !name.trim()"
        title="Добавить игру" aria-label="Добавить игру"><Plus :size="22" /></button>
    </form>
    <div v-if="games.length" class="game-list-scroll" tabindex="0" role="region" aria-label="Список игр">
      <TransitionGroup name="list" tag="ul" class="game-list">
        <GameListItem v-for="game in games" :key="game.id" :game="game" :locked="locked"
          :wins="wins[game.id] ?? 0" :winner="winner?.id === game.id" :rename="rename"
          @toggle="$emit('toggle', game)" @remove="$emit('remove', game)" />
      </TransitionGroup>
    </div>
    <div v-else class="empty-state">
      <Gamepad2 :size="28" /><strong>Библиотека пуста</strong>
      <p>Добавьте хотя бы две игры, чтобы крутить колесо.</p>
    </div>
    <div class="library-footer">
      <button class="text-button" type="button" :disabled="locked" @click="$emit('bulk')">
        <ListPlus :size="17" /> Добавить списком
      </button>
      <button class="text-button danger" type="button" :disabled="locked || !games.length" @click="$emit('clear')">
        <Trash2 :size="15" /> Очистить
      </button>
    </div>
  </section>
</template>
