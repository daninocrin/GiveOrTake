<script setup lang="ts">
defineEmits(['play'])
</script>

<template>
  <main>
    <p>Guess how long things take. 5 new questions every day.</p>
    <button @click="$emit('play')">Play</button>
  </main>
</template>