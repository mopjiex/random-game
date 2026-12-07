<script setup lang="ts">
import { History, Trash2 } from 'lucide-vue-next'
import type { SpinResult } from '../types'

defineProps<{ entries: SpinResult[]; total: number; locked: boolean }>()
defineEmits<{ clear: [] }>()
const date = new Intl.DateTimeFormat('ru', { dateStyle: 'short', timeStyle: 'short' })
</script>

<template>
  <section class="panel history-panel" aria-labelledby="history-heading">
    <div class="panel-heading">
      <span class="section-icon"><History :size="18" /></span>
      <h2 id="history-heading">История</h2>
      <span class="counter" title="Всего вращений" :aria-label="'Всего вращений: ' + total">{{ total }}</span>
      <button v-if="entries.length" class="icon-button row-button danger" type="button" :disabled="locked"
        aria-label="Очистить историю" title="Очистить историю" @click="$emit('clear')"><Trash2 :size="17" /></button>
    </div>
    <div v-if="entries.length" class="history-scroll" role="region" aria-label="Записи истории" tabindex="0">
      <ol class="history-list">
        <li v-for="entry in entries" :key="entry.number">
          <span class="history-number">#{{ entry.number }}</span>
          <strong :title="entry.name">{{ entry.name }}</strong>
          <time :datetime="new Date(entry.time).toISOString()">{{ date.format(entry.time) }}</time>
        </li>
      </ol>
    </div>
    <p v-else class="history-empty">Здесь появятся результаты вращений.</p>
  </section>
</template>
