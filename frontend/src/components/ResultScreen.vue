<script setup lang="ts">
import GuessFeedback from './GuessFeedback.vue'
import type { PlayedQuestion } from '../types'

defineProps<{ results: PlayedQuestion[]; fireStage: number }>()
defineEmits(['home'])

// one ending for each stage of the fire, from 0 to 6
const ENDINGS = [
  'Your fire went out',
  'Only a few embers are left',
  'You kept a small flame alive',
  'You end with a cozy campfire',
  'You end with a warm fire',
  'You end with a big fire',
  'You lit a huge blaze!',
]
</script>

<template>
  <main>
    <h2 class="text-center text-2xl">Today's results</h2>
    <p class="mt-2 text-center text-lg">{{ ENDINGS[fireStage] }}</p>
    <ol class="my-4 divide-y divide-ink/20">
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
