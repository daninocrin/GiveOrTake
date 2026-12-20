<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import GuessFeedback from './GuessFeedback.vue'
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
  good: 'Great guess! You feed the fire',
  okay: 'Not bad, the fire holds',
  poor: 'Not this time! The fire fades a bit',
}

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
    result.value = guessResult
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
    <p v-if="result" class="mt-4 mb-2 text-lg font-bold">{{ REACTIONS[result.rating] }}</p>
    <GuessFeedback v-if="result" :answer="result.answer" :difference="result.difference" :unit="result.unit" />
    <button v-else class="btn" @click="submitGuess">Guess</button>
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