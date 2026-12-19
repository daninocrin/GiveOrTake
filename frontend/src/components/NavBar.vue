<script setup lang="ts">
defineEmits(['home'])
</script>

<template>
  <nav class="bar fixed inset-x-0 bottom-0 flex h-14 items-center gap-2 bg-accent px-2 text-ink">
    <button class="bar-button cursor-pointer px-4 py-2 hover:brightness-110" @click="$emit('home')">
      Home
    </button>
  </nav>
</template>

<style scoped>
/* light and dark edges, so it looks like an old computer */
.bar {
  box-shadow: inset 0 4px 0 rgb(255 255 255 / 0.35);
}

.bar-button {
  box-shadow:
    inset 3px 3px 0 rgb(255 255 255 / 0.35),
    inset -3px -3px 0 var(--color-accent-dark);
}

/* the edges swap, so it looks pressed */
.bar-button:active {
  box-shadow:
    inset 3px 3px 0 var(--color-accent-dark),
    inset -3px -3px 0 rgb(255 255 255 / 0.35);
}
</style>
