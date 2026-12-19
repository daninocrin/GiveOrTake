<script setup lang="ts">
defineProps<{ title: string }>()
defineEmits(['close'])
</script>

<template>
  <!-- a small window above the bar, the one who uses it decides if it's left or right -->
  <section class="fixed bottom-16 w-72 border-4 border-accent bg-card text-ink" :aria-label="title">
    <div class="flex items-center justify-between bg-accent pb-1 pl-2">
      <h2>{{ title }}</h2>
      <button
        class="bevel flex size-8 cursor-pointer items-center justify-center hover:brightness-110"
        :aria-label="`Close ${title.toLowerCase()}`"
        @click="$emit('close')"
      >
        <!-- pixel cross -->
        <svg class="size-[14px]" viewBox="0 0 7 7" fill="currentColor" shape-rendering="crispEdges">
          <path d="M0 0h2v1h1v1h1v-1h1v-1h2v2h-1v1h-1v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1h-2v-2h1v-1h1v-1h-1v-1h-1z" />
        </svg>
      </button>
    </div>

    <div class="p-4">
      <slot />
    </div>
  </section>
</template>
