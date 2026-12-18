<script setup lang="ts">
defineEmits(['play'])
</script>

<template>
  <main class="my-auto text-center">
    <p>Guess how long things take. 5 new questions every day.</p>
    <button class="btn" @click="$emit('play')">Play</button>
  </main>
</template>