<script setup lang="ts">
import { Gamepad2, Maximize, Minimize, Volume2, VolumeX } from 'lucide-vue-next'

defineProps<{ count: number; muted: boolean; fullscreen: boolean; fullscreenAvailable: boolean }>()
defineEmits<{ sound: []; fullscreen: [] }>()
</script>

<template>
  <header class="app-header">
    <div class="header-inner flex items-center justify-between">
      <div class="brand flex items-center">
        <span class="brand-icon"><Gamepad2 :size="23" /></span>
        <span>GAME<span class="brand-accent"> ROULETTE</span></span>
      </div>
      <div class="header-actions flex items-center">
        <span class="header-count" title="Всего игр в библиотеке">
          <span class="status-dot"></span> {{ count }} <span class="header-count-label">в библиотеке</span>
        </span>
        <button class="icon-button top-button" type="button"
          :title="muted ? 'Включить звук' : 'Выключить звук'"
          :aria-label="muted ? 'Включить звук' : 'Выключить звук'"
          :aria-pressed="!muted" @click="$emit('sound')">
          <VolumeX v-if="muted" :size="18" /><Volume2 v-else :size="18" />
        </button>
        <button class="icon-button top-button" type="button" :disabled="!fullscreenAvailable"
          :title="fullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'"
          :aria-label="fullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'"
          @click="$emit('fullscreen')">
          <Minimize v-if="fullscreen" :size="17" /><Maximize v-else :size="17" />
        </button>
      </div>
    </div>
  </header>
</template>
