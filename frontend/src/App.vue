<script setup lang="ts">
import { ref } from 'vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'
import ResultScreen from './components/ResultScreen.vue'
import type { PlayedQuestion } from './types'

const isPlaying = ref(false) // becomes true when the player clicks Play
const results = ref<PlayedQuestion[]>([]) // filled when the game is finished
</script>

<template>
  <h1 class="text-4xl text-brass">Give or Take</h1>
  <ResultScreen v-if="results.length > 0" :results="results" />
  <GameScreen v-else-if="isPlaying" @finish="results = $event" />
  <HomeScreen v-else @play="isPlaying = true" />
</template>