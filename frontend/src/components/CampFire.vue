<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{ stage: number }>() // 0 is only smoke, 6 is a huge blaze

const FLAME_HEIGHTS = [0, 4, 9, 14, 19, 23, 27] // in pixels, one for each stage
const CENTER = 18 // middle of the drawing
const GROUND = 28 // where the flame starts

const canvas = ref<HTMLCanvasElement | null>(null)
const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches // player wants less movement

let height = FLAME_HEIGHTS[props.stage] ?? 0 // current height of the flame
let tick = 0 // goes up with every drawing, makes the flame move
let timer: number | undefined

const draw = () => {
  const pen = canvas.value?.getContext('2d')
  if (!pen) return

  // draws one block of pixels
  const block = (x: number, y: number, width: number, blockHeight: number, color: string) => {
    pen.fillStyle = color
    pen.fillRect(x, y, width, blockHeight)
  }

  // draws one centered row of the flame
  const row = (y: number, width: number, color: string, shift = 0) => {
    const size = Math.max(1, Math.round(width))
    block(Math.floor(CENTER - size / 2) + shift, y, size, 1, color)
  }

  pen.clearRect(0, 0, 36, 32)

  // flame, row by row from top to bottom
  for (let i = 0; i < height; i++) {
    const y = GROUND - height + i
    const progress = (i + 1) / height // 0 at the top, 1 at the bottom
    const width = height * 0.92 * Math.min(1, progress * 1.25) * (progress > 0.92 ? 0.8 : 1)
    const shift = progress < 0.65 && height > 5 && (i + tick) % 4 > 1 ? 1 : 0 // flicker

    row(y, width, '#e8503a', shift)
    if (progress > 0.3 && width > 3) row(y, width * 0.62, '#ff9a3d')
    if (progress > 0.6 && width > 5) row(y, width * 0.32, '#ffe08a')
  }

  // wood
  block(10, 28, 16, 2, '#7a3b2e')
  block(7, 29, 5, 2, '#5b2a4a')
  block(24, 29, 5, 2, '#5b2a4a')

  // smoke when the fire is almost out
  if (height < 6) {
    for (let i = 0; i < 4; i++) {
      const y = 24 - ((tick + i * 5) % 20)
      block((y + i) % 4 < 2 ? 17 : 19, y, 2, 2, '#b9a3ab')
    }
  }
}

// move the flame a bit closer to the height of its stage, then draw it
const update = () => {
  if (!isCalm) tick++

  const target = FLAME_HEIGHTS[props.stage] ?? 0
  if (height < target) height++
  if (height > target) height--

  draw()
}

onMounted(() => {
  draw()
  timer = window.setInterval(update, 200)
})

onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <canvas ref="canvas" class="campfire" width="36" height="32" role="img" aria-label="Campfire"></canvas>
</template>

<style scoped>
.campfire {
  width: 144px;
  height: 128px;
  margin: -24px auto 28px; /* top: moves the fire up, bottom: space to the text */
  image-rendering: pixelated; /* keeps the pixels sharp */
}
</style>
