<script setup lang="ts">
import { ref } from 'vue'
import { sendAuth } from '../auth'
import type { Player } from '../types'
import ForgotPassword from './ForgotPassword.vue'
import PrivacyText from './PrivacyText.vue'

defineProps<{ player: Player | null }>() // null when nobody is logged in
const emit = defineEmits<{ loggedIn: [player: Player, isNew: boolean]; loggedOut: [] }>()

const showPrivacy = ref(false) // opens and closes the privacy text
const isDeleting = ref(false) // true when the player wants to delete the account
const hasForgotten = ref(false) // true when the player forgot the password
const isRegistering = ref(false) // switches between log in and register
const emailOrUsername = ref('') // for logging in, both work
const email = ref('')
const username = ref('')
const password = ref('')
const repeatedPassword = ref('') // only to catch typos, the backend never gets this one
const showPassword = ref(false) // dots or readable text
const errorMessage = ref('') // shown when something goes wrong
let isSending = false // true while the backend is busy

const switchForm = () => {
  isRegistering.value = !isRegistering.value
  errorMessage.value = ''
  password.value = ''
  repeatedPassword.value = ''
  showPassword.value = false
}

const submitForm = async () => {
  if (isSending) return

  if (isRegistering.value && password.value !== repeatedPassword.value) {
    errorMessage.value = 'The passwords are not the same'
    return
  }

  isSending = true
  errorMessage.value = ''

  try {
    const response = isRegistering.value
      ? await sendAuth('register', { email: email.value, username: username.value, password: password.value })
      : await sendAuth('login', { emailOrUsername: emailOrUsername.value, password: password.value })

    emit('loggedIn', await response.json(), isRegistering.value)
  } catch (error) {
    errorMessage.value = (error as Error).message
  } finally {
    isSending = false
  }
}

const logOut = async () => {
  errorMessage.value = ''

  try {
    await sendAuth('logout')
    emit('loggedOut')
  } catch (error) {
    errorMessage.value = (error as Error).message
  }
}

// opens and closes the delete form
const toggleDeleting = () => {
  isDeleting.value = !isDeleting.value
  errorMessage.value = ''
  password.value = ''
}

const deleteAccount = async () => {
  errorMessage.value = ''

  try {
    await sendAuth('me', { password: password.value }, 'DELETE')
    emit('loggedOut')
  } catch (error) {
    errorMessage.value = (error as Error).message
  }
}
</script>

<template>
  <PrivacyText v-if="showPrivacy" @close="showPrivacy = false" />

  <!-- delete the account -->
  <main v-else-if="player && isDeleting" class="mx-auto my-auto w-full max-w-sm">
    <h2 class="text-center text-2xl">Delete account</h2>
    <p class="mt-4 text-sm">Your account will be deleted in 30 days. Changed your mind? Log in before then, and you keep it.</p>

    <form class="mt-4 space-y-4" @submit.prevent="deleteAccount">
      <label class="block">
        Password
        <input v-model="password" class="field" type="password" autocomplete="current-password" required />
      </label>

      <p v-if="errorMessage" class="text-center text-accent-dark" role="alert">{{ errorMessage }}</p>

      <div class="text-center">
        <button class="btn mt-2">Delete</button>
      </div>
    </form>

    <p class="mt-6 text-center text-sm">
      <button class="cursor-pointer underline underline-offset-4" @click="toggleDeleting">
        No, keep my account
      </button>
    </p>
  </main>

  <!-- logged in -->
  <main v-else-if="player" class="my-auto text-center">
    <h2 class="text-2xl">Hi, {{ player.username }}!</h2>
    <button class="btn" @click="logOut">Log out</button>
    <p v-if="errorMessage" class="mt-4 text-accent-dark" role="alert">{{ errorMessage }}</p>
    <p class="mt-8 text-sm">
      <button class="cursor-pointer underline underline-offset-4" @click="toggleDeleting">Delete account</button>
    </p>
    <p class="mt-3 text-sm">
      <button class="cursor-pointer underline underline-offset-4" @click="showPrivacy = true">Privacy</button>
    </p>
  </main>

  <ForgotPassword
    v-else-if="hasForgotten"
    @logged-in="emit('loggedIn', $event, false)"
    @cancel="hasForgotten = false"
  />

  <!-- log in or register -->
  <main v-else class="mx-auto my-auto w-full max-w-sm">
    <h2 class="text-center text-2xl">{{ isRegistering ? 'Register' : 'Log in' }}</h2>

    <form class="mt-4 space-y-4" @submit.prevent="submitForm">
      <label v-if="!isRegistering" class="block">
        Email or username
        <input v-model="emailOrUsername" class="field" type="text" autocomplete="username" required />
      </label>

      <label v-else class="block">
        Email
        <!-- "username" tells the browser to save this one together with the password -->
        <input v-model="email" class="field" type="email" autocomplete="username" required />
      </label>

      <label v-if="isRegistering" class="block">
        Username
        <input
          v-model="username"
          class="field"
          type="text"
          autocomplete="nickname"
          minlength="3"
          maxlength="16"
          required
        />
      </label>

      <label class="block">
        Password
        <input
          v-model="password"
          class="field"
          :type="showPassword ? 'text' : 'password'"
          :autocomplete="isRegistering ? 'new-password' : 'current-password'"
          required
        />
      </label>

      <button
        class="cursor-pointer text-xs underline underline-offset-4"
        type="button"
        @click="showPassword = !showPassword"
      >
        {{ showPassword ? 'Hide password' : 'Show password' }}
      </button>

      <template v-if="isRegistering">
        <p class="text-xs">
          At least 8 characters, with a small letter, a capital letter, a number and a special symbol.
        </p>

        <label class="block">
          Repeat password
          <input
            v-model="repeatedPassword"
            class="field"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            required
          />
        </label>
      </template>

      <p v-if="errorMessage" class="text-center text-accent-dark" role="alert">{{ errorMessage }}</p>

      <div class="text-center">
        <button class="btn mt-2">{{ isRegistering ? 'Register' : 'Log in' }}</button>
      </div>
    </form>

    <p class="mt-6 text-center text-sm">
      {{ isRegistering ? 'Already have an account?' : "Don't have an account yet?" }}
      <button class="cursor-pointer underline underline-offset-4" @click="switchForm">
        {{ isRegistering ? 'Log in here!' : 'Register here!' }}
      </button>
    </p>
    <p v-if="!isRegistering" class="mt-3 text-center text-sm">
      <button class="cursor-pointer underline underline-offset-4" @click="hasForgotten = true">
        Forgot your password?
      </button>
    </p>
    <p class="mt-3 text-center text-sm">
      <button class="cursor-pointer underline underline-offset-4" @click="showPrivacy = true">Privacy</button>
    </p>
  </main>
</template>
