<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import GuessFeedback from './GuessFeedback.vue'
import type { PlayedQuestion, Rating } from '../types'

interface Question {
  id: number
  text: string
  unit: string
}

interface GuessResult {
  answer: number
  difference: number
  unit: string
  rating: Rating
}

// what the player reads after a guess
const REACTIONS: Record<Rating, string> = {
  good: 'Great guess! You feed the fire',
  okay: 'Not bad, the fire holds',
  poor: 'Way off! The fire fades',
}

const emit = defineEmits<{
  rated: [rating: Rating]
  finish: [playedQuestions: PlayedQuestion[]]
}>()

const questions = ref<Question[]>([]) // today's questions, empty until loaded
const currentIndex = ref(0) // which question we're on, 0 is the first
const currentQuestion = computed(() => questions.value[currentIndex.value])
const isLastQuestion = computed(() => currentIndex.value === questions.value.length - 1)
const guess = ref<number | null>(null) // what the player typed
const result = ref<GuessResult | null>(null) // empty until the player guesses
const playedQuestions: PlayedQuestion[] = [] // everything the player guessed so far

// get the questions when this screen opens
onMounted(async () => {
  const response = await fetch('/api/questions/today')
  questions.value = await response.json()
})

// send the guess to the backend
const submitGuess = async () => {
  const question = currentQuestion.value
  if (!question || typeof guess.value !== 'number') return // nothing typed yet

  const response = await fetch('/api/questions/guess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId: question.id, guess: guess.value }),
  })
  const guessResult: GuessResult = await response.json()

  result.value = guessResult
  emit('rated', guessResult.rating) // tells App.vue how good the guess was
}

// remember this guess, then go to the next question or finish the game
const nextQuestion = () => {
  if (!currentQuestion.value || !result.value || guess.value === null) return

  playedQuestions.push({
    text: currentQuestion.value.text,
    guess: guess.value,
    ...result.value, // answer, difference and unit
  })

  if (isLastQuestion.value) {
    emit('finish', playedQuestions)
    return
  }

  currentIndex.value++
  guess.value = null
  result.value = null
}
</script>

<template>
  <main v-if="currentQuestion" class="my-auto text-center">
    <p class="text-xl">{{ currentQuestion.text }}</p>
    <div class="mt-6 mb-2">
      <input
        v-model="guess"
        class="w-36 border-4 border-ink bg-white px-4 py-3 text-lg focus:border-accent focus:outline-none"
        type="number"
        step="any"
        :disabled="result !== null"
      />
      {{ currentQuestion.unit }}
    </div>
    <p v-if="result" class="mt-4 mb-2 text-lg font-bold">{{ REACTIONS[result.rating] }}</p>
    <GuessFeedback v-if="result" :answer="result.answer" :difference="result.difference" :unit="result.unit" />
    <button v-else class="btn" @click="submitGuess">Guess</button>
    <button v-if="result" class="btn" @click="nextQuestion">
      {{ isLastQuestion ? 'See results' : 'Next question' }}
    </button>
  </main>
</template>