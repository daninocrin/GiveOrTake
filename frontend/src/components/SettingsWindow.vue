<script setup lang="ts">
import PixelWindow from './PixelWindow.vue'

defineProps<{ isSoundOn: boolean; volume: number }>()
defineEmits<{ close: []; toggleSound: []; changeVolume: [level: number] }>()

const LEVELS = [0, 20, 40, 60, 80, 100] // one bar for each, in percent
</script>

<template>
  <PixelWindow class="right-2" title="Settings" @close="$emit('close')">
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <span>Sound:</span>
        <button
          class="bevel w-16 cursor-pointer bg-accent py-2 hover:brightness-110"
          :aria-label="isSoundOn ? 'Turn sound off' : 'Turn sound on'"
          @click="$emit('toggleSound')"
        >
          {{ isSoundOn ? 'On' : 'Off' }}
        </button>
      </div>

      <div>
        <p class="flex justify-between">
          <span>Volume:</span>
          <span>{{ volume }}%</span>
        </p>
        <div class="mt-2 flex justify-between">
          <button
            v-for="level in LEVELS"
            :key="level"
            class="flex h-12 w-9 cursor-pointer items-end"
            :aria-label="`Volume ${level}%`"
            :aria-pressed="level === volume"
            @click="$emit('changeVolume', level)"
          >
            <!-- the higher the level, the taller the bar -->
            <span
              class="w-full"
              :class="isSoundOn && level <= volume ? 'bg-accent' : 'bg-ink/20'"
              :style="{ height: `${8 + level * 0.4}px` }"
            ></span>
          </button>
        </div>
      </div>
    </div>
  </PixelWindow>
</template>
