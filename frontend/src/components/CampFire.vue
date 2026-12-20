<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ stage: number }>() // 0 is only smoke, 6 is a huge blaze

// the rows in campfire.png: 0 smoke, 1 small, 2 default, 3 big, 4 huge
const ROWS = [0, 1, 1, 2, 3, 3, 4] // the fire for each stage
const FIRST_CHANGE_ROW = 5 // here the fire grows from row 0 to 1, the next row is 1 to 2, and so on

const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches // player wants less movement

const fire = computed(() => ROWS[props.stage] ?? 0)
const row = ref(fire.value) // the row on the screen
const change = ref<'grow' | 'shrink' | null>(null) // null when the fire just burns

// go to a fire of another size, growing and shrinking use the same row
watch(fire, (newFire, oldFire) => {
  const isNextSize = Math.abs(newFire - oldFire) === 1

  if (isCalm || !isNextSize) {
    stopChange()
    return
  }

  row.value = FIRST_CHANGE_ROW + Math.min(newFire, oldFire)
  change.value = newFire > oldFire ? 'grow' : 'shrink'
})

// the fire has its new size
const stopChange = () => {
  row.value = fire.value
  change.value = null
}
</script>

<template>
  <div
    class="campfire"
    :class="[change, { smoke: row === 0 }]"
    :style="{ backgroundPositionY: `${row * -160}px` }"
    role="img"
    aria-label="Campfire"
    @animationend="stopChange"
  ></div>
</template>

<style scoped>
/* shows one frame of the picture, 4 times bigger: a frame is 32 by 40 pixels, and a row has 6 of them */
.campfire {
  width: 128px;
  height: 160px;
  margin: -24px auto 20px; /* top: moves the fire up, bottom: space to the text */
  background: url('../assets/campfire.png') 0 0 / 768px 1440px;
  image-rendering: pixelated; /* keeps the pixels sharp */
  animation: burn 0.9s steps(6) infinite;
}

/* smoke is slower than fire */
.smoke {
  animation-duration: 1.2s;
}

/* a change plays only once */
.grow {
  animation: grow 0.6s steps(6);
}

.shrink {
  animation: shrink 0.6s steps(6);
}

/* goes through the 6 frames of a row */
@keyframes burn {
  to {
    background-position-x: -768px;
  }
}

/* the same, but another name makes it start at the first frame */
@keyframes grow {
  to {
    background-position-x: -768px;
  }
}

/* from the last frame back to the first */
@keyframes shrink {
  from {
    background-position-x: -640px;
  }

  to {
    background-position-x: 128px;
  }
}

/* the player wants less movement */
@media (prefers-reduced-motion: reduce) {
  .campfire {
    animation: none;
  }
}
</style>
