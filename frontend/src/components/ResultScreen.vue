<script setup lang="ts">
import GuessFeedback from './GuessFeedback.vue'
import type { PlayedQuestion } from '../types'

defineProps<{ results: PlayedQuestion[] }>()
</script>

<template>
  <main>
    <h2>Today's results</h2>
    <ol>
      <li v-for="result in results" :key="result.text">
        <p>{{ result.text }}</p>
        <GuessFeedback
          :guess="result.guess"
          :answer="result.answer"
          :difference="result.difference"
          :unit="result.unit"
        />
      </li>
    </ol>
    <p>Come back tomorrow for 5 new questions!</p>
  </main>
</template>
