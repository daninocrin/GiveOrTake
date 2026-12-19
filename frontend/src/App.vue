<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import CampFire from './components/CampFire.vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'
import NavBar from './components/NavBar.vue'
import ResultScreen from './components/ResultScreen.vue'
import ShareButton from './components/ShareButton.vue'
import { pauseMusic, playMusic } from './music'
import { getToday, loadProgress, saveProgress } from './progress'
import type { PlayedQuestion } from './types'

const QUESTIONS_PER_DAY = 5 // the same as in the backend
const START_STAGE = 3 // the fire you start with
const MAX_STAGE = 6 // the biggest fire

const screen = ref<'home' | 'game' | 'results'>('home')
const playedQuestions = ref<PlayedQuestion[]>(loadProgress()) // today's guesses so far
const questionNumber = ref(1) // the question on the screen
let gameDate = getToday() // the day this game belongs to

const isFinished = computed(() => playedQuestions.value.length >= QUESTIONS_PER_DAY)

const playButtonText = computed(() => {
  if (isFinished.value) return 'See results'
  if (playedQuestions.value.length > 0) return 'Continue'
  return 'Play'
})

// size of the campfire: good guesses make it bigger, poor ones smaller
const fireStage = computed(() => {
  let stage = START_STAGE

  for (const question of playedQuestions.value) {
    if (question.rating === 'good' && stage < MAX_STAGE) stage++
    if (question.rating === 'poor' && stage > 0) stage--
  }

  return stage
})

const isSoundOn = ref(localStorage.getItem('sound') !== 'off') // the browser remembers the choice

const startGame = () => {
  gameDate = getToday()
  playedQuestions.value = loadProgress() // load again, it could be a new day by now
  questionNumber.value = playedQuestions.value.length + 1
  screen.value = isFinished.value ? 'results' : 'game'
}

// remember every guess, also after a refresh
const addGuess = (question: PlayedQuestion) => {
  playedQuestions.value.push(question)
  saveProgress(gameDate, playedQuestions.value)
}

// browsers only allow sound after a click or key press, so start at the very first one
const startMusic = () => {
  window.removeEventListener('pointerup', startMusic)
  window.removeEventListener('keydown', startMusic)

  if (isSoundOn.value) playMusic()
}

onMounted(() => {
  window.addEventListener('pointerup', startMusic)
  window.addEventListener('keydown', startMusic)
})

const toggleSound = () => {
  isSoundOn.value = !isSoundOn.value
  localStorage.setItem('sound', isSoundOn.value ? 'on' : 'off')

  if (isSoundOn.value) playMusic()
  else pauseMusic()
}
</script>

<template>
  <!-- the space at the bottom (pb-20) keeps the bar from covering the game -->
  <div class="flex min-h-screen flex-col items-center p-4 pb-20">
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
      <p v-if="screen === 'game'" class="mb-8 text-center text-sm">
        Question {{ questionNumber }} of {{ QUESTIONS_PER_DAY }}
      </p>
      <CampFire :stage="fireStage" />
      <HomeScreen v-if="screen === 'home'" :button-text="playButtonText" @play="startGame">
        <ShareButton v-if="isFinished" :fire-stage="fireStage" />
      </HomeScreen>
      <GameScreen
        v-else-if="screen === 'game'"
        :played-questions="playedQuestions"
        @guessed="addGuess"
        @next="questionNumber++"
        @finish="screen = 'results'"
      />
      <ResultScreen v-else :results="playedQuestions" :fire-stage="fireStage" @home="screen = 'home'">
        <ShareButton :fire-stage="fireStage" />
      </ResultScreen>
    </div>

    <NavBar @home="screen = 'home'" />
  </div>
</template>
