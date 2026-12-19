<script setup lang="ts">
import { ref } from 'vue'
import CampFire from './components/CampFire.vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import { pauseMusic, playMusic } from './music'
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

const isSoundOn = ref(localStorage.getItem('sound') !== 'off') // the browser remembers the choice

const startGame = () => {
  isPlaying.value = true
  if (isSoundOn.value) playMusic()
}

const toggleSound = () => {
  isSoundOn.value = !isSoundOn.value
  localStorage.setItem('sound', isSoundOn.value ? 'on' : 'off')

  if (isSoundOn.value) playMusic()
  else pauseMusic()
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
    <button
      class="absolute top-4 right-4 cursor-pointer p-2 text-title hover:brightness-110"
      :aria-label="isSoundOn ? 'Turn music off' : 'Turn music on'"
      @click="toggleSound"
    >
      <!-- pixel music note, with a line through it when the music is off -->
      <svg class="size-8" viewBox="0 0 10 10" fill="currentColor" shape-rendering="crispEdges">
        <path d="M3 1h6v7h-3v-2h2v-3h-4v6h-3v-2h2z" />
        <path v-if="!isSoundOn" class="text-accent" d="M0 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1z" />
      </svg>
    </button>

    <h1 class="mt-12 mb-6 text-center sm:mt-0 text-4xl sm:text-6xl">Give or Take</h1>

    <!-- play area -->
    <div class="my-auto flex min-h-96 w-full flex-col max-w-xl border-6 border-accent bg-card p-6 sm:p-8 text-ink">
      <CampFire :stage="fireStage" />
      <ResultScreen v-if="results.length > 0" :results="results" :fire-stage="fireStage" @home="goHome" />
      <GameScreen v-else-if="isPlaying" @rated="updateFire" @finish="results = $event" />
      <HomeScreen v-else @play="startGame" />
    </div>
  </div>
</template>
