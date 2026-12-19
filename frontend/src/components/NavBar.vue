<script setup lang="ts">
defineEmits(['home', 'settings'])
</script>

<template>
  <nav class="bar fixed inset-x-0 bottom-0 flex h-14 items-center gap-2 bg-accent px-2 text-ink">
    <button class="bevel cursor-pointer px-4 py-2 hover:brightness-110" @click="$emit('home')">
      Home
    </button>

    <button
      class="bevel ml-auto flex size-10 cursor-pointer items-center justify-center hover:brightness-110"
      aria-label="Settings"
      @click="$emit('settings')"
    >
      <!-- pixel cog wheel -->
      <svg class="size-[22px]" viewBox="0 0 11 11" fill="currentColor" shape-rendering="crispEdges">
        <path d="M4 0h3v4h-3zM4 7h3v4h-3zM0 4h4v3h-4zM7 4h4v3h-4z" />
        <path d="M1 1h2v1h-2zM8 1h2v1h-2zM1 9h2v1h-2zM8 9h2v1h-2z" />
        <path d="M1 2h9v1h-9zM2 3h7v1h-7zM2 7h7v1h-7zM1 8h9v1h-9z" />
      </svg>
    </button>
  </nav>
</template>

<style scoped>
/* light edge on top */
.bar {
  box-shadow: inset 0 4px 0 rgb(255 255 255 / 0.35);
}
</style>
