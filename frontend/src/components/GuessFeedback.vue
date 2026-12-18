<script setup lang="ts">
defineProps<{ guess?: number; answer: number; difference: number; unit: string }>()
</script>

<template>
  <p>
    <template v-if="guess !== undefined">Your guess was {{ guess }} {{ unit }}. </template>
    The answer is {{ answer }} {{ unit }}. You were off by {{ difference }} {{ unit }}.
  </p>
</template>
