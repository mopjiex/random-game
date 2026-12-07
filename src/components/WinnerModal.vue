<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import confetti from 'canvas-confetti'
import { Play, RotateCcw, Trash2, Trophy } from 'lucide-vue-next'
import type { Game } from '../types'
import ModalDialog from './ModalDialog.vue'

const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ close: []; play: []; again: []; exclude: [] }>()
const canvas = useTemplateRef('canvas')
let burst: ReturnType<typeof confetti.create> | undefined

onMounted(() => {
  if (!canvas.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  burst = confetti.create(canvas.value, { resize: true, disableForReducedMotion: true })
  const colors = ['#b388ff', '#df7be6', '#6f8cff', '#eae2ff', props.game.color]
  void burst({ colors, angle: 62, spread: 66, particleCount: 75, origin: { x: 0.13, y: 0.68 } })
  void burst({ colors, angle: 118, spread: 66, particleCount: 75, origin: { x: 0.87, y: 0.68 } })
})

onBeforeUnmount(() => burst?.reset())
</script>

<template>
  <ModalDialog title="ИГРА ВЫБРАНА!" winner @close="emit('close')">
    <template #effects><canvas ref="canvas" class="winner-confetti" aria-hidden="true"></canvas></template>
    <template #icon><span class="modal-icon trophy-icon"><Trophy :size="32" /></span></template>
    <p class="winner-name" :class="{ 'winner-name-long': game.name.length > 64 }"
      :tabindex="game.name.length > 64 ? 0 : undefined">{{ game.name }}</p>
    <div class="modal-actions winner-actions">
      <button type="button" class="primary-button" autofocus @click="emit('play')"><Play :size="18" /> Играть!</button>
      <button type="button" class="secondary-button" @click="emit('again')"><RotateCcw :size="17" /> Крутить ещё</button>
      <button type="button" class="text-button danger" @click="emit('exclude')"><Trash2 :size="16" /> Убрать из колеса</button>
    </div>
  </ModalDialog>
</template>
