<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { Aperture, Gamepad2 } from 'lucide-vue-next'
import type { Game } from '../types'

const props = defineProps<{ games: Game[]; winner?: Game }>()
const rotor = useTemplateRef('rotor')
const pointer = useTemplateRef('pointer')
const canvas = useTemplateRef('canvas')
let resize: ResizeObserver | undefined
let mounted = false

defineExpose({ rotor, pointer })

const size = 480
const center = size / 2
const radius = 222
const circle = Math.PI * 2

function draw() {
  const element = canvas.value
  if (!element) return
  const pixels = Math.max(1, Math.round(element.clientWidth * Math.min(window.devicePixelRatio, 3)))
  if (element.width !== pixels) {
    element.width = pixels
    element.height = pixels
  }

  const ctx = element.getContext('2d')
  if (!ctx) return
  ctx.setTransform(pixels / size, 0, 0, pixels / size, 0, 0)
  ctx.clearRect(0, 0, size, size)
  ctx.translate(center, center)

  const count = props.games.length
  const sweep = circle / Math.max(1, count)
  const light = ctx.createRadialGradient(0, 0, 40, 0, 0, radius)
  light.addColorStop(0, 'rgba(9, 6, 23, 0.6)')
  light.addColorStop(0.65, 'rgba(9, 6, 23, 0.12)')
  light.addColorStop(1, 'rgba(255, 255, 255, 0.11)')

  if (!count) {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, circle)
    ctx.fillStyle = '#1b1528'
    ctx.fill()
  }

  for (const [index, game] of props.games.entries()) {
    const start = -Math.PI / 2 + sweep * index
    const end = start + sweep
    const selected = game.id === props.winner?.id
    ctx.globalAlpha = props.winner && !selected ? 0.27 : 1
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, radius, start, end)
    ctx.closePath()
    ctx.fillStyle = game.color
    ctx.fill()
    ctx.fillStyle = light
    ctx.fill()
    if (count > 1 && count <= 140) {
      ctx.strokeStyle = selected ? '#fff2fc' : 'rgba(255, 255, 255, 0.26)'
      ctx.lineWidth = selected ? 2.4 : 0.9
      ctx.stroke()
    }
    if (count <= 70 || selected) {
      drawLabel(ctx, game.name, start + sweep / 2, sweep)
    }
  }

  ctx.globalAlpha = 1
  if (count > 1 && count <= 70) {
    for (let index = 0; index < count; index++) {
      const angle = -Math.PI / 2 + index * sweep
      ctx.beginPath()
      ctx.arc(Math.cos(angle) * 215, Math.sin(angle) * 215, 2.1, 0, circle)
      ctx.fillStyle = '#eee2ffcc'
      ctx.fill()
    }
  }
}

function drawLabel(ctx: CanvasRenderingContext2D, name: string, angle: number, sweep: number) {
  const labelRadius = 144
  const maxWidth = 137
  const flip = Math.cos(angle) < 0
  ctx.save()
  ctx.rotate(angle)
  ctx.translate(labelRadius, 0)
  if (flip) ctx.rotate(Math.PI)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  let fontSize = Math.max(10, Math.min(17, labelRadius * sweep * 0.63))
  ctx.font = '800 ' + fontSize + 'px Inter Variable, system-ui'
  while (fontSize > 10 && ctx.measureText(name).width > maxWidth) {
    fontSize--
    ctx.font = '800 ' + fontSize + 'px Inter Variable, system-ui'
  }
  let label = name
  if (ctx.measureText(name).width > maxWidth) {
    const letters = [...name].slice(0, 48)
    while (letters.length && ctx.measureText(letters.join('') + '…').width > maxWidth) letters.pop()
    label = letters.join('') + '…'
  }
  ctx.fillStyle = '#fff'
  ctx.shadowColor = '#170d2fba'
  ctx.shadowBlur = 4
  ctx.shadowOffsetY = 1
  ctx.fillText(label, 0, 0)
  ctx.restore()
}

onMounted(() => {
  mounted = true
  resize = new ResizeObserver(draw)
  if (canvas.value) resize.observe(canvas.value)
  draw()
  void document.fonts.ready.then(() => { if (mounted) draw() })
})
watch(() => [props.games, props.winner], draw, { deep: true, flush: 'post' })
onBeforeUnmount(() => {
  mounted = false
  resize?.disconnect()
})
</script>

<template>
  <div class="wheel-stage">
    <div class="wheel-orbit" aria-hidden="true"></div>
    <div class="wheel-crosshair" aria-hidden="true"></div>
    <div class="wheel-shell" :class="{ 'wheel-won': winner }" role="img"
      :aria-label="winner ? 'Выбрана игра ' + winner.name : 'Колесо: ' + games.length + ' активных игр'">
      <div ref="rotor" class="wheel-rotor">
        <canvas ref="canvas" aria-hidden="true"></canvas>
      </div>
      <div class="wheel-rim" aria-hidden="true"></div>
      <div class="wheel-hub" aria-hidden="true">
        <Aperture v-if="games.length" /><Gamepad2 v-else />
      </div>
      <div ref="pointer" class="wheel-pointer" aria-hidden="true"><span></span></div>
    </div>
  </div>
</template>
