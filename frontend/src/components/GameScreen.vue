<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import GuessFeedback from './GuessFeedback.vue'
import { playReaction } from '../music'
import type { PlayedQuestion, Rating } from '../types'

interface Question {
  id: number
  difficulty: string
  text: string
  unit: string
}

interface GuessResult {
  answer: number
  difference: number
  unit: string
  rating: Rating
  streak?: number // only if the player is logged in
}

// what the player reads after a guess
const REACTIONS: Record<Rating, string> = {
  perfect: 'PERFECT! The fire roars',
  good: 'Great guess! You feed the fire',
  okay: 'Not bad, the fire holds',
  poor: 'Not this time! The fire fades a bit',
}

const TIMEOUT_REACTION = "Time's up! The fire fades a bit"
const TIME_LIMIT = 25 // seconds the player gets for each question
const WARNING_TIME = 10 // the bar changes color when this many seconds are left

const props = defineProps<{ playedQuestions: PlayedQuestion[] }>() // what was already guessed today
const emit = defineEmits<{
  guessed: [question: PlayedQuestion, streak?: number]
  next: []
  finish: []
}>()

const questions = ref<Question[]>([]) // the questions that are left today, empty until loaded
const currentIndex = ref(0) // which question we're on, 0 is the first
const currentQuestion = computed(() => questions.value[currentIndex.value])
const isLastQuestion = computed(() => currentIndex.value === questions.value.length - 1)
const guess = ref<number | null>(null) // what the player typed
const result = ref<GuessResult | null>(null) // empty until the player guesses
const errorMessage = ref('') // shown when something goes wrong
let isSending = false // true while the backend checks a guess
const timeLeft = ref(TIME_LIMIT) // seconds left for this question
const timedOut = ref(false) // true if the time ran out before the player guessed
let timerId: number | undefined

const loadQuestions = async () => {
  errorMessage.value = ''

  try {
    const response = await fetch('/api/questions/today')
    if (!response.ok) throw new Error('Loading the questions failed')

    const todayQuestions: Question[] = await response.json()

    // skip the ones the player already guessed
    questions.value = todayQuestions.filter(
      (question) => !props.playedQuestions.some((played) => played.id === question.id),
    )
  } catch {
    errorMessage.value = "Couldn't load the questions. Try again in a moment."
  }
}

onMounted(loadQuestions) // get the questions when this screen opens

// the timer circle is drawn with square pixels: a dark ring, a thin line inside it that empties and a light middle
const CIRCLE_SIZE = 15 // pixels wide and high
const timerCells = computed(() => {
  const fill = timeLeft.value <= WARNING_TIME ? 'var(--color-accent-dark)' : 'var(--color-accent)'
  const middle = CIRCLE_SIZE / 2
  const cells: { x: number; y: number; color: string }[] = []

  for (let y = 0; y < CIRCLE_SIZE; y++) {
    for (let x = 0; x < CIRCLE_SIZE; x++) {
      const dx = x + 0.5 - middle
      const dy = y + 0.5 - middle
      const distance = Math.hypot(dx, dy)
      if (distance > CIRCLE_SIZE / 2) continue // outside the circle

      let color = 'white' // the middle, where the number is
      if (distance >= middle - 1) {
        color = 'var(--color-ink)' // the ring
      } else if (distance >= middle - 2) {
        const turn = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI) // 0 at the top, clockwise
        color = turn < timeLeft.value / TIME_LIMIT ? fill : 'white'
      }
      cells.push({ x, y, color })
    }
  }
  return cells
})

const stopTimer = () => {
  clearInterval(timerId)
  timerId = undefined
}

// count down from the moment a question shows up
const startTimer = () => {
  stopTimer()
  timedOut.value = false
  timeLeft.value = TIME_LIMIT
  const endTime = Date.now() + TIME_LIMIT * 1000 // a clock time, so a slow tab can't make it last longer

  timerId = window.setInterval(() => {
    timeLeft.value = Math.max(0, (endTime - Date.now()) / 1000)
    if (timeLeft.value === 0) timeIsUp()
  }, 100)
}

// time ran out: the answer is nothing, whatever was typed. The backend counts 0 as a poor guess.
const timeIsUp = () => {
  stopTimer()
  timedOut.value = true
  guess.value = 0
  submitGuess()
}

// a new question shows up (first load or next question)
watch(currentQuestion, (question) => {
  if (question) startTimer()
})
onUnmounted(stopTimer)

// send the guess to the backend
const submitGuess = async () => {
  const question = currentQuestion.value
  const playerGuess = guess.value
  if (!question || typeof playerGuess !== 'number') return // nothing typed yet
  if (isSending) return // a double click counts as one guess

  isSending = true
  errorMessage.value = ''

  try {
    const response = await fetch('/api/questions/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: question.id, guess: playerGuess }),
    })

    // the question isn't from today anymore
    if (response.status === 404) {
      errorMessage.value = 'A new day has started! Refresh the page for new questions.'
      return
    }
    if (!response.ok) throw new Error('Sending the guess failed')

    const { streak, ...guessResult }: GuessResult = await response.json()
    stopTimer()
    result.value = guessResult
    playReaction(guessResult.rating)
    emit('guessed', { id: question.id, text: question.text, guess: playerGuess, ...guessResult }, streak)
  } catch {
    errorMessage.value = "Couldn't send your guess. Try again in a moment."
  } finally {
    isSending = false
  }
}

// go to the next question, or finish the game
const nextQuestion = () => {
  if (isLastQuestion.value) {
    emit('finish')
    return
  }

  emit('next')
  currentIndex.value++
  guess.value = null
  result.value = null
}
</script>

<template>
  <main v-if="currentQuestion" class="my-auto text-center">
    <p class="mb-3 text-sm">Difficulty: {{ currentQuestion.difficulty }}</p>
    <p class="text-xl">{{ currentQuestion.text }}</p>
    <div class="mt-6 mb-2">
      <input
        v-model="guess"
        class="w-36 border-4 border-ink bg-white px-4 py-3 text-lg focus:border-accent focus:outline-none"
        type="number"
        step="any"
        :disabled="result !== null"
        @keyup.enter="submitGuess"
      />
      {{ currentQuestion.unit }}
    </div>
    <p v-if="errorMessage" class="mt-4 text-accent-dark" role="alert">{{ errorMessage }}</p>
    <p v-if="result" class="mt-4 mb-2 text-lg font-bold">
      {{ timedOut ? TIMEOUT_REACTION : REACTIONS[result.rating] }}
    </p>
    <GuessFeedback v-if="result" :answer="result.answer" :difference="result.difference" :unit="result.unit" />
    <div v-else class="relative inline-block">
      <button class="btn" @click="submitGuess">Guess</button>
      <!-- the time left, as a pixel circle that empties -->
      <div
        class="absolute bottom-1 left-full ml-4 h-[45px] w-[45px]"
        role="timer"
        :aria-label="`${Math.ceil(timeLeft)} seconds left`"
      >
        <svg viewBox="0 0 15 15" shape-rendering="crispEdges" class="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect v-for="cell in timerCells" :key="cell.x + '-' + cell.y" :x="cell.x" :y="cell.y" width="1" height="1" :fill="cell.color" />
        </svg>
        <span class="absolute inset-0 flex items-center justify-center text-xs">{{ Math.ceil(timeLeft) }}</span>
      </div>
    </div>
    <button v-if="result" class="btn" @click="nextQuestion">
      {{ isLastQuestion ? 'See results' : 'Next question' }}
    </button>
  </main>

  <!-- the questions couldn't be loaded -->
  <main v-else-if="errorMessage" class="my-auto text-center">
    <p role="alert">{{ errorMessage }}</p>
    <button class="btn" @click="loadQuestions">Try again</button>
  </main>
</template>