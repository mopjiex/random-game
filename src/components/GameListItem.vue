<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import { Check, Eye, EyeOff, Pencil, Trash2, Trophy, X } from 'lucide-vue-next'
import type { Game } from '../types'

const props = defineProps<{
  game: Game; wins: number; locked: boolean; winner: boolean
  rename: (game: Game, name: string) => boolean
}>()
defineEmits<{ toggle: []; remove: [] }>()
const editing = ref(false)
const draft = ref('')
const input = useTemplateRef('input')
const editButton = useTemplateRef('editButton')

async function edit() {
  draft.value = props.game.name
  editing.value = true
  await nextTick()
  input.value?.select()
}

async function finish(save: boolean) {
  if (save && !props.rename(props.game, draft.value)) return
  editing.value = false
  await nextTick()
  editButton.value?.focus()
}
</script>

<template>
  <li class="game-row" :class="{ inactive: !game.active, 'game-won': winner }">
    <span class="game-swatch" :style="{ '--swatch': game.color }"></span>
    <form v-if="editing" class="edit-form" @submit.prevent="finish(true)">
      <input ref="input" v-model="draft" aria-label="Новое название игры" :disabled="locked"
        @keydown.esc.stop.prevent="finish(false)" />
      <button type="submit" class="icon-button row-button" title="Сохранить название"
        aria-label="Сохранить название" :disabled="locked"><Check :size="16" /></button>
      <button type="button" class="icon-button row-button" title="Отменить правку"
        aria-label="Отменить правку" @click="finish(false)"><X :size="16" /></button>
    </form>
    <template v-else>
      <span class="game-name" :title="game.name">{{ game.name }}</span>
      <span v-if="wins" class="game-wins" :title="'Побед: ' + wins" :aria-label="'Побед: ' + wins">
        <Trophy :size="12" />{{ wins }}
      </span>
      <div class="row-actions">
        <button class="icon-button row-button" type="button" :disabled="locked"
          :title="game.active ? 'Исключить из колеса' : 'Вернуть в колесо'"
          :aria-label="(game.active ? 'Исключить ' : 'Вернуть ') + game.name"
          :aria-pressed="game.active" @click="$emit('toggle')">
          <Eye v-if="game.active" :size="16" /><EyeOff v-else :size="16" />
        </button>
        <button ref="editButton" class="icon-button row-button" type="button" :disabled="locked"
          title="Редактировать название" :aria-label="'Редактировать ' + game.name" @click="edit">
          <Pencil :size="15" />
        </button>
        <button class="icon-button row-button danger" type="button" :disabled="locked"
          title="Удалить игру" :aria-label="'Удалить ' + game.name" @click="$emit('remove')">
          <Trash2 :size="15" />
        </button>
      </div>
    </template>
  </li>
</template>
