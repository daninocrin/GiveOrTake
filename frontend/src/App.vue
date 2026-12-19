<script setup lang="ts">
import { ref } from 'vue'
import CampFire from './components/CampFire.vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import type { PlayedQuestion, Rating } from './types'

const isPlaying = ref(false) // becomes true when the player clicks Play
const results = ref<PlayedQuestion[]>([]) // filled when the game is finished
const fireStage = ref(3) // size of the campfire, from 0 to 6

// make the fire bigger or smaller after a guess
const updateFire = (rating: Rating) => {
  if (rating === 'good' && fireStage.value < 6) {
    fireStage.value++
  }

  if (rating === 'poor' && fireStage.value > 0) {
    fireStage.value--
  }
}

// clear the game and show the home screen again
const goHome = () => {
  results.value = []
  isPlaying.value = false
  fireStage.value = 3
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center p-4">
    <h1 class="mb-6 text-center text-4xl sm:text-6xl">Give or Take</h1>

    <!-- play area -->
    <div class="my-auto flex min-h-96 w-full flex-col max-w-xl border-6 border-accent bg-card p-6 sm:p-8 text-ink">
      <CampFire :stage="fireStage" />
      <ResultScreen v-if="results.length > 0" :results="results" :fire-stage="fireStage" @home="goHome" />
      <GameScreen v-else-if="isPlaying" @rated="updateFire" @finish="results = $event" />
      <HomeScreen v-else @play="isPlaying = true" />
    </div>
  </div>
</template>
