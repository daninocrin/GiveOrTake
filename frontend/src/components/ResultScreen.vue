<script setup lang="ts">
import type { PlayedQuestion } from '../types'

defineProps<{ results: PlayedQuestion[] }>()
</script>

<template>
  <main>
    <h2>Today's results</h2>
    <ol>
      <li v-for="result in results" :key="result.text">
        <p>{{ result.text }}</p>
        <p>Your guess: {{ result.guess }} {{ result.unit }}</p>
        <p>Answer: {{ result.answer }} {{ result.unit }}</p>
        <p>You were {{ result.difference }} {{ result.unit }} off</p>
      </li>
    </ol>
    <p>Come back tomorrow for 5 new questions!</p>
  </main>
</template>
