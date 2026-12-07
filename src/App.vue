<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Aperture, CircleDot, ListPlus, Sparkles, Trash2 } from 'lucide-vue-next'
import AppHeader from './components/AppHeader.vue'
import GameLibrary from './components/GameLibrary.vue'
import ModalDialog from './components/ModalDialog.vue'
import RouletteWheel from './components/RouletteWheel.vue'
import SpinHistory from './components/SpinHistory.vue'
import ToastNotification from './components/ToastNotification.vue'
import WinnerModal from './components/WinnerModal.vue'
import { cleanName, useLocalStorage } from './composables/useLocalStorage'
import { useGameLibrary } from './composables/useGameLibrary'
import { useRoulette } from './composables/useRoulette'
import { useSound } from './composables/useSound'
import { useSpinHistory } from './composables/useSpinHistory'
import type { Game } from './types'

type Modal = 'winner' | 'bulk' | 'clear-games' | 'clear-history'

const state = useLocalStorage()
const library = useGameLibrary(state)
const { activeGames } = library
const history = useSpinHistory(state)
const sound = useSound(() => state.muted)
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const { spinning, winner, start } = useRoulette(
  intensity => sound.play('tick', intensity),
  (game) => {
    history.record(game)
    sound.play('winner')
    modal.value = 'winner'
  },
)
const wheel = useTemplateRef('wheel')
const spinButton = useTemplateRef('spinButton')
const modal = ref<Modal>()
const bulkText = ref('')
const bulkError = ref('')
const fullscreen = ref(false)
const fullscreenAvailable = document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function'
const message = ref('')
const warning = ref(false)
let toastTimer = 0
const canSpin = computed(() => !spinning.value && activeGames.value.length >= 2)
const status = computed(() => {
  if (spinning.value) return 'Колесо вращается'
  if (winner.value) return 'Игра выбрана'
  return activeGames.value.length >= 2 ? 'Готово к запуску' : 'Нужно две активные игры'
})

watch(activeGames, () => { winner.value = undefined }, { flush: 'sync' })

function toast(text: string, isWarning = false) {
  clearTimeout(toastTimer)
  message.value = text
  warning.value = isWarning
  toastTimer = window.setTimeout(() => { message.value = '' }, 3400)
}

function action() {
  void sound.unlock().then(() => sound.play('action'))
}

function spin() {
  const rotor = wheel.value?.rotor
  const pointer = wheel.value?.pointer
  if (!canSpin.value || modal.value || !rotor || !pointer) return
  void sound.unlock().then(() => sound.play('start'))
  start(activeGames.value, rotor, pointer, motionPreference.matches)
}

function closeModal() {
  const returningFromWinner = modal.value === 'winner'
  modal.value = undefined
  if (returningFromWinner) void nextTick(() => spinButton.value?.focus())
}

function playWinner() {
  if (winner.value) toast('Результат сохранён')
  action()
  closeModal()
}

function spinAgain() {
  closeModal()
  spin()
}

function excludeWinner() {
  const game = winner.value
  if (!game) return
  game.active = false
  action()
  toast('Игра исключена из колеса')
  closeModal()
}

function add(name: string) {
  if (spinning.value) return false
  if (!library.add([name])) {
    toast(cleanName(name) ? 'Эта игра уже есть в библиотеке' : 'Введите название игры', true)
    return false
  }
  action()
  toast('Игра добавлена')
  return true
}

function rename(game: Game, name: string) {
  if (spinning.value) return false
  const saved = library.rename(game, name)
  if (saved) {
    action()
    toast('Название сохранено')
  } else {
    toast(cleanName(name) ? 'Это название уже занято' : 'Введите название игры', true)
  }
  return saved
}

function toggle(game: Game) {
  if (spinning.value) return
  game.active = !game.active
  action()
  toast(game.active ? 'Игра возвращена в колесо' : 'Игра исключена из колеса')
}

function remove(game: Game) {
  if (spinning.value) return
  library.remove(game)
  action()
  toast('Игра удалена')
}

function openModal(type: Modal) {
  if (spinning.value) return
  if (type === 'bulk') {
    bulkText.value = ''
    bulkError.value = ''
  }
  action()
  modal.value = type
}

function addBulk() {
  if (spinning.value) return
  const count = library.add(bulkText.value.split(/\r?\n/u))
  if (!count) {
    bulkError.value = 'В списке нет новых названий'
    return
  }
  action()
  closeModal()
  toast('Добавлено игр: ' + count)
}

function confirmClear() {
  if (spinning.value) return
  if (modal.value === 'clear-games') {
    library.clear()
    toast('Библиотека очищена')
  } else {
    history.clear()
    toast('История очищена')
  }
  action()
  closeModal()
}

function toggleSound() {
  state.muted = !state.muted
  sound.mute(state.muted)
  if (!state.muted) action()
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('Полноэкранный режим недоступен', true)
  }
}

function updateFullscreen() {
  fullscreen.value = !!document.fullscreenElement
}

function handleKeyboard(event: KeyboardEvent) {
  if (event.code !== 'Space' || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
      event.shiftKey || event.isComposing || event.defaultPrevented || modal.value || !canSpin.value) return
  if (event.target instanceof Element &&
      event.target.closest('input, textarea, select, button, a[href], [contenteditable]:not([contenteditable="false"])')) return
  event.preventDefault()
  spin()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyboard)
  document.addEventListener('fullscreenchange', updateFullscreen)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyboard)
  document.removeEventListener('fullscreenchange', updateFullscreen)
  clearTimeout(toastTimer)
})
</script>

<template>
  <AppHeader :count="state.games.length" :muted="state.muted" :fullscreen="fullscreen"
    :fullscreen-available="fullscreenAvailable" @sound="toggleSound" @fullscreen="toggleFullscreen" />
  <main class="page">
    <div class="intro">
      <h1>GAME <span>ROULETTE</span></h1>
      <p>Добавьте любимые игры и доверьте выбор колесу.</p>
    </div>
    <div class="dashboard">
      <section class="panel wheel-panel" aria-labelledby="wheel-heading">
        <div class="panel-heading wheel-heading">
          <span class="section-icon"><CircleDot :size="19" /></span>
          <h2 id="wheel-heading">Колесо выбора</h2>
          <span class="wheel-status" :class="{ rolling: spinning, won: winner }" role="status">
            <span class="status-dot"></span>{{ status }}
          </span>
        </div>
        <RouletteWheel ref="wheel" :games="activeGames" :winner="winner" />
        <div class="wheel-controls">
          <button ref="spinButton" type="button" class="spin-button" :disabled="!canSpin" @click="spin">
            <Aperture v-if="spinning" :size="21" class="spin-glyph" /><Sparkles v-else :size="20" />
            {{ spinning ? 'ВРАЩАЕТСЯ' : 'КРУТИТЬ' }}
          </button>
          <p class="keyboard-hint"><kbd>Space</kbd> для запуска</p>
        </div>
      </section>
      <div class="side-panels">
        <GameLibrary :games="state.games" :active-count="activeGames.length" :locked="spinning"
          :winner="winner" :wins="state.wins" :add="add" :rename="rename"
          @bulk="openModal('bulk')" @clear="openModal('clear-games')" @toggle="toggle" @remove="remove" />
        <SpinHistory :entries="state.history" :total="state.spins" :locked="spinning"
          @clear="openModal('clear-history')" />
      </div>
    </div>
  </main>

  <WinnerModal v-if="modal === 'winner' && winner" :game="winner" @close="closeModal"
    @play="playWinner" @again="spinAgain" @exclude="excludeWinner" />
  <ModalDialog v-else-if="modal === 'bulk'" title="Добавить списком" @close="closeModal">
    <template #icon><span class="modal-icon"><ListPlus :size="24" /></span></template>
    <form @submit.prevent="addBulk">
      <label for="bulk-games">Введите каждое название с новой строки.</label>
      <textarea id="bulk-games" v-model="bulkText" rows="6" aria-describedby="bulk-error" @input="bulkError = ''" placeholder="Hades&#10;Hollow Knight" autofocus></textarea>
      <p id="bulk-error" class="bulk-error" aria-live="polite">{{ bulkError }}</p>
      <div class="modal-actions">
        <button type="button" class="secondary-button" @click="closeModal">Отмена</button>
        <button type="submit" class="primary-button" :disabled="!bulkText.trim()">Добавить игры</button>
      </div>
    </form>
  </ModalDialog>
  <ModalDialog v-else-if="modal" :title="modal === 'clear-games' ? 'Очистить библиотеку?' : 'Очистить историю?'"
    @close="closeModal">
    <template #icon><span class="modal-icon danger-icon"><Trash2 :size="23" /></span></template>
    <p>{{ modal === 'clear-games' ? 'Все игры будут удалены из библиотеки.' : 'Последние результаты будут удалены.' }}</p>
    <div class="modal-actions">
      <button type="button" class="secondary-button" autofocus @click="closeModal">Отмена</button>
      <button type="button" class="danger-button" @click="confirmClear">Очистить</button>
    </div>
  </ModalDialog>
  <ToastNotification :message="message" :warning="warning" />
</template>
