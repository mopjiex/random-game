<script setup lang="ts">
import { CircleCheck, Info } from 'lucide-vue-next'

defineProps<{ message: string; warning: boolean }>()
</script>

<template>
  <div class="toast-region" aria-live="polite" aria-atomic="true">
    <Transition name="toast">
      <div v-if="message" class="toast" :class="{ 'toast-warning': warning }">
        <Info v-if="warning" :size="19" /><CircleCheck v-else :size="19" />
        <span>{{ message }}</span>
      </div>
    </Transition>
  </div>
</template>
