<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AccountScreen from './components/AccountScreen.vue'
import CampFire from './components/CampFire.vue'
import HomeScreen from './components/HomeScreen.vue'
import GameScreen from './components/GameScreen.vue'
import NavBar from './components/NavBar.vue'
import PixelWindow from './components/PixelWindow.vue'
import ResultScreen from './components/ResultScreen.vue'
import SettingsWindow from './components/SettingsWindow.vue'
import ShareButton from './components/ShareButton.vue'
import { pauseMusic, playMusic, setVolume } from './music'
import { getToday, loadProgress, saveProgress } from './progress'
import { finishDay, getStreak, moveStreakToAccount } from './streak'
import type { PlayedQuestion, Player } from './types'

const QUESTIONS_PER_DAY = 5 // the same as in the backend
const START_STAGE = 3 // the fire you start with
const MAX_STAGE = 6 // the biggest fire

const screen = ref<'home' | 'game' | 'results' | 'account'>('home')
const playedQuestions = ref<PlayedQuestion[]>(loadProgress()) // today's guesses so far
const questionNumber = ref(1) // the question on the screen
let gameDate = getToday() // the day this game belongs to

const player = ref<Player | null>(null) // who is logged in, null is nobody
const isNewPlayer = ref(false) // true right after registering

const isFinished = computed(() => playedQuestions.value.length >= QUESTIONS_PER_DAY)

// days in a row the player finished, from the account or from the browser if nobody is logged in
const streak = ref(getStreak())

// shown on the home screen as long as someone is logged in
const welcomeText = computed(() => {
  if (!player.value) return ''
  if (player.value.isSaved) return `Welcome back, ${player.value.username}! Your account won't be deleted.`
  return `Welcome${isNewPlayer.value ? '' : ' back'}, ${player.value.username}!`
})

const playButtonText = computed(() => {
  if (isFinished.value) return 'See results'
  if (playedQuestions.value.length > 0) return 'Continue'
  return 'Play'
})

// size of the campfire: good and perfect guesses make it bigger, poor ones smaller
const fireStage = computed(() => {
  let stage = START_STAGE

  for (const question of playedQuestions.value) {
    if ((question.rating === 'good' || question.rating === 'perfect') && stage < MAX_STAGE) stage++
    if (question.rating === 'poor' && stage > 0) stage--
  }

  return stage
})

type WindowName = 'modes' | 'leaderboard' | 'settings'
const openWindow = ref<WindowName | null>(null) // only one window is open at a time

// the same button opens and closes a window
const toggleWindow = (name: WindowName) => {
  openWindow.value = openWindow.value === name ? null : name
}

const isSoundOn = ref(localStorage.getItem('sound') !== 'off') // the browser remembers the choice
const volume = ref(Number(localStorage.getItem('volume') ?? 60)) // in percent, also remembered
setVolume(volume.value)

const startGame = () => {
  gameDate = getToday()
  playedQuestions.value = loadProgress() // load again, it could be a new day by now
  questionNumber.value = playedQuestions.value.length + 1
  if (!player.value) streak.value = getStreak()
  screen.value = isFinished.value ? 'results' : 'game'
}

// remember every guess, also after a refresh
const addGuess = (question: PlayedQuestion, accountStreak?: number) => {
  playedQuestions.value.push(question)
  saveProgress(gameDate, playedQuestions.value)

  // the backend counts for players with an account, the browser for everyone else
  if (accountStreak !== undefined) streak.value = accountStreak
  else if (isFinished.value) streak.value = finishDay(gameDate)
}

// browsers only allow sound after a click or key press, so start at the very first one
const startMusic = () => {
  window.removeEventListener('pointerup', startMusic)
  window.removeEventListener('keydown', startMusic)

  if (isSoundOn.value) playMusic()
}

// shows the streak of the account, and adds what the player did before logging in
const showAccountStreak = async (loggedInPlayer: Player) => {
  streak.value = loggedInPlayer.streak
  streak.value = (await moveStreakToAccount(loadProgress())) ?? streak.value
}

// the cookie tells the backend who this is, so players stay logged in after a refresh
const loadPlayer = async () => {
  try {
    const response = await fetch('/api/auth/me')
    if (response.ok) player.value = await response.json()
    if (player.value) await showAccountStreak(player.value)
  } catch {
    // the backend is down, the game still works without an account
  }
}

const logIn = (newPlayer: Player, isNew: boolean) => {
  player.value = newPlayer
  isNewPlayer.value = isNew
  screen.value = 'home'
  showAccountStreak(newPlayer)
}

const logOut = () => {
  player.value = null
  streak.value = getStreak()
  screen.value = 'home'
}

onMounted(() => {
  loadPlayer()
  window.addEventListener('pointerup', startMusic)
  window.addEventListener('keydown', startMusic)
})

const toggleSound = () => {
  isSoundOn.value = !isSoundOn.value
  localStorage.setItem('sound', isSoundOn.value ? 'on' : 'off')

  if (isSoundOn.value) playMusic()
  else pauseMusic()
}

const changeVolume = (level: number) => {
  volume.value = level
  localStorage.setItem('volume', String(level))
  setVolume(level)

  if (!isSoundOn.value) toggleSound() // choosing a volume also turns the sound on
}
</script>

<template>
  <!-- the space at the bottom (pb-20) keeps the bar from covering the game -->
  <div class="flex min-h-screen flex-col items-center p-4 pb-20">
    <h1 class="mt-12 mb-6 text-center sm:mt-0 text-4xl sm:text-6xl">Give or Take</h1>

    <!-- play area -->
    <div class="my-auto flex min-h-96 w-full flex-col max-w-xl border-6 border-accent bg-card p-6 sm:p-8 text-ink">
      <p v-if="screen === 'game'" class="mb-8 text-center text-sm">
        Question {{ questionNumber }} of {{ QUESTIONS_PER_DAY }}
      </p>
      <CampFire v-if="screen !== 'account'" :stage="fireStage" />
      <HomeScreen v-if="screen === 'home'" :button-text="playButtonText" :welcome-text="welcomeText" @play="startGame">
        <ShareButton v-if="isFinished" :fire-stage="fireStage" />
      </HomeScreen>
      <GameScreen
        v-else-if="screen === 'game'"
        :played-questions="playedQuestions"
        @guessed="addGuess"
        @next="questionNumber++"
        @finish="screen = 'results'"
      />
      <AccountScreen
        v-else-if="screen === 'account'"
        :player="player"
        @logged-in="logIn"
        @logged-out="logOut"
      />
      <ResultScreen v-else :results="playedQuestions" :fire-stage="fireStage" @home="screen = 'home'">
        <ShareButton :fire-stage="fireStage" />
      </ResultScreen>
    </div>

    <PixelWindow v-if="openWindow === 'modes'" class="left-2" title="Modes" @close="openWindow = null">
      <p>Coming soon!</p>
      <p class="mt-2 text-sm">New ways to play, like crazy units and counting in your head.</p>
    </PixelWindow>
    <PixelWindow v-if="openWindow === 'leaderboard'" class="left-2" title="Leaderboard" @close="openWindow = null">
      <p>Coming soon!</p>
      <p class="mt-2 text-sm">See how good your guesses are compared to other players.</p>
    </PixelWindow>
    <SettingsWindow
      v-if="openWindow === 'settings'"
      :is-sound-on="isSoundOn"
      :volume="volume"
      @close="openWindow = null"
      @toggle-sound="toggleSound"
      @change-volume="changeVolume"
    />
    <NavBar
      :streak="streak"
      @home="screen = 'home'"
      @account="screen = 'account'"
      @modes="toggleWindow('modes')"
      @leaderboard="toggleWindow('leaderboard')"
      @settings="toggleWindow('settings')"
    />
  </div>
</template>
