<script setup lang="ts">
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
      <li v-for="(result, index) in results" :key="result.id">
        <details class="group">
          <summary class="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <span>{{ index + 1 }}. {{ result.text }}</span>
            <span class="ml-auto group-open:rotate-90" aria-hidden="true">&gt;</span>
          </summary>
          <div class="pb-4">
            <p>Your guess: {{ result.guess }} {{ result.unit }}</p>
            <p>Answer: {{ result.answer }} {{ result.unit }}</p>
            <p>Off by: {{ result.difference }} {{ result.unit }}</p>
          </div>
        </details>
      </li>
    </ol>
    <div class="text-center">
      <p>Come back tomorrow for 5 new questions!</p>
      <div class="flex flex-wrap justify-center gap-x-4">
        <button class="btn" @click="$emit('home')">Back to home</button>
        <slot />
      </div>
    </div>
  </main>
</template>
