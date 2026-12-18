<script setup lang="ts">
import GuessFeedback from './GuessFeedback.vue'
import type { PlayedQuestion } from '../types'

defineProps<{ results: PlayedQuestion[] }>()
defineEmits(['home'])
</script>

<template>
  <main>
    <h2 class="text-center font-title text-3xl">Today's results</h2>
    <ol class="my-4 divide-y divide-wood/20">
      <li v-for="(result, index) in results" :key="result.text" class="py-4">
        <p class="font-semibold">{{ index + 1 }}. {{ result.text }}</p>
        <GuessFeedback
          :guess="result.guess"
          :answer="result.answer"
          :difference="result.difference"
          :unit="result.unit"
        />
      </li>
    </ol>
    <div class="text-center">
      <p>Come back tomorrow for 5 new questions!</p>
      <button class="btn" @click="$emit('home')">Back to home</button>
    </div>
  </main>
</template>
