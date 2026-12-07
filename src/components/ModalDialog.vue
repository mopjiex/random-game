<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { X } from 'lucide-vue-next'

defineProps<{ title: string; winner?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef('dialog')
let returnFocus: HTMLElement | null = null

onMounted(() => {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  dialog.value?.showModal()
})

onBeforeUnmount(() => {
  dialog.value?.close()
  returnFocus?.focus()
})
</script>

<template>
  <dialog ref="dialog" class="modal" :class="{ 'winner-modal': winner }" aria-labelledby="modal-heading"
    @cancel.prevent="emit('close')" @click.self="emit('close')">
    <slot name="effects"></slot>
    <div class="modal-body">
      <button type="button" class="icon-button modal-close" aria-label="Закрыть окно" title="Закрыть"
        @click="emit('close')"><X :size="20" /></button>
      <slot name="icon"></slot>
      <h2 id="modal-heading">{{ title }}</h2>
      <slot></slot>
    </div>
  </dialog>
</template>
