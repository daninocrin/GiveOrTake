<script setup lang="ts">
defineProps<{ isSoundOn: boolean; volume: number }>()
defineEmits<{ close: []; toggleSound: []; changeVolume: [level: number] }>()

const LEVELS = [0, 20, 40, 60, 80, 100] // one bar for each, in percent
</script>

<template>
  <section class="fixed right-2 bottom-16 w-72 border-4 border-accent bg-card text-ink" aria-label="Settings">
    <div class="flex items-center justify-between bg-accent pb-1 pl-2">
      <h2>Settings</h2>
      <button
        class="bevel flex size-8 cursor-pointer items-center justify-center hover:brightness-110"
        aria-label="Close settings"
        @click="$emit('close')"
      >
        <!-- pixel cross -->
        <svg class="size-[14px]" viewBox="0 0 7 7" fill="currentColor" shape-rendering="crispEdges">
          <path d="M0 0h2v1h1v1h1v-1h1v-1h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1v-1h1v-1h-1v-1h-1z" />
        </svg>
      </button>
    </div>

    <div class="space-y-4 p-4">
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
  </section>
</template>
