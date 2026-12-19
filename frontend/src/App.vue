<script setup lang="ts">
import { ref } from 'vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import type { PlayedQuestion } from './types'

const isPlaying = ref(false) // becomes true when the player clicks Play
const results = ref<PlayedQuestion[]>([]) // filled when the game is finished

// clear the game and show the home screen again
const goHome = () => {
  results.value = []
  isPlaying.value = false
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center p-4">
    <h1 class="mb-6 text-center text-4xl sm:text-6xl">Give or Take</h1>

    <!-- play area -->
    <div class="my-auto flex min-h-96 w-full flex-col max-w-xl border-6 border-accent bg-card p-6 sm:p-8 text-ink">
      <ResultScreen v-if="results.length > 0" :results="results" @home="goHome" />
      <GameScreen v-else-if="isPlaying" @finish="results = $event" />
      <HomeScreen v-else @play="isPlaying = true" />
    </div>
  </div>
</template>
